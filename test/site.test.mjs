import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {DatabaseSync} from 'node:sqlite';
import {randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createServer} from 'node:net';
const root=fileURLToPath(new URL('../',import.meta.url));

test('Prévia, endereços publicados e pedidos locais',async t=>{
 const data=mkdtempSync(join(tmpdir(),'apito-form-test-'));
 const socket=createServer();
 socket.listen(0,'127.0.0.1');await once(socket,'listening');
 const port=socket.address().port;await new Promise(r=>socket.close(r));
 const proc=spawn(process.execPath,['server.mjs'],{cwd:root,env:{...process.env,PORT:String(port),APITO_LEAD_DIR:data},stdio:['ignore','pipe','pipe']});
 t.after(async()=>{if(proc.exitCode===null&&proc.signalCode===null){const closed=once(proc,'exit');proc.kill();await closed;}rmSync(data,{force:true,recursive:true});});
 await Promise.race([once(proc.stdout,'data'),once(proc,'exit').then(()=>{throw Error('Servidor encerrou')})]);
 const base='http://localhost:'+port;
 const request=(p,options)=>fetch(base+p,options);
 await t.test('team building tem etapas, perguntas e links sem resíduos dos contadores',async()=>{
  const html=await (await request('/dinamica-team-building-com-bateria-de-escola-de-samba/')).text();
  const main=html.match(/<main[^>]*>([\s\S]*?)<\/main>/)[1];
  assert.doesNotMatch(main,/\+\s*0 mil|Pessoas por atividade até|De atividade, 120 no total min/);
  assert.equal((main.match(/<h1>/g)||[]).length,1);
  assert.equal((main.match(/<summary>/g)||[]).length,5);
  for(const [,title] of main.matchAll(/<h2>(.*?)<\/h2>/g))assert.ok(title.length<90,title);
  for(const [,path] of main.matchAll(/href="(\/[^"]*)"/g))assert.equal((await request(path,{method:'HEAD'})).status,200,path);
 });
 const payload={pedido:randomUUID(),nome:'Pessoa de teste',telefone:'11999990000',servico:'Evento corporativo',ciente:'sim',utm_source:'teste'};
 const post=input=>request('/api/orcamentos',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input)});
 await t.test('formulário inválido não gera confirmação',async()=>{
  const r=await post({...payload,telefone:'12'});assert.equal(r.status,422);assert.ok((await r.json()).fields.telefone);
 });
 await t.test('confirmação depende de gravação e reenvio não duplica',async()=>{
  const r=await post(payload);assert.equal(r.status,201);const {protocolo}=await r.json();
  assert.equal((await (await post(payload)).json()).protocolo,protocolo);
  const db=new DatabaseSync(join(data,'solicitacoes.sqlite'),{readOnly:true});
  try{const rows=db.prepare('select dados from solicitacoes').all();assert.equal(rows.length,1);assert.equal(JSON.parse(rows[0].dados).attribution.utm_source,'teste');}finally{db.close();}
  assert.match(await (await request('/pedido-salvo/'+protocolo+'/')).text(),/Pedido salvo/);
  assert.equal((await request('/pedido-salvo/'+randomUUID()+'/')).status,404);
 });
 await t.test('todos os caminhos do sitemap oficial resolvem no novo site',async()=>{
  const inventory=JSON.parse(readFileSync(join(root,'data/sitemap-inventory.json'),'utf8'));
  const urls=[...new Set(Object.values(inventory).flat())];
  for(let i=0;i<urls.length;i+=16){
   await Promise.all(urls.slice(i,i+16).map(async path=>{const r=await request(path,{method:'HEAD'});assert.equal(r.status,200,path);assert.match(r.headers.get('content-type'),/html/);}));
  }
 });
 await t.test('SEO, FAQ e erro legítimo para URL desconhecida',async()=>{
  const r=await request('/');const html=await r.text();
  assert.match(r.headers.get('x-robots-tag'),/noindex/);
  assert.equal((html.match(/<h1\b/g)||[]).length,1);
  const ld=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  const faq=ld['@graph'].find(x=>x['@type']==='FAQPage');assert.ok(faq.mainEntity.length);
  for(const q of faq.mainEntity)assert.ok(html.includes(q.acceptedAnswer.text));
  assert.match(await (await request('/sitemap_index.xml')).text(),/post_tag-sitemap/);
  assert.equal((await request('/rota-inexistente-teste/')).status,404);
 });
 await t.test('busca e paginação acessíveis sem JavaScript',async()=>{
  assert.match(await (await request('/mapa-do-site/?q=bateria')).text(),/resultados/);
  assert.equal((await request('/blog/?pagina=2')).status,200);
  assert.equal((await request('/blog/?pagina=90000')).status,404);
 });
 await t.test('guias editoriais aparecem no blog e no sitemap com páginas de leitura próprias',async()=>{
  const guides=JSON.parse(readFileSync(join(root,'data/guias-editoriais.json'),'utf8'));
  assert.ok(guides.length>=3);
  const listing=await (await request('/blog/')).text();
  const sitemap=await (await request('/post-sitemap.xml')).text();
  for(const guide of guides){
   assert.ok(listing.includes('href="'+guide.path+'"'),guide.path);
   assert.ok(sitemap.includes(guide.path+'</loc>'));
   const response=await request(guide.path);
   assert.equal(response.status,200);
   const html=await response.text();
   assert.equal((html.match(/<h1\b/g)||[]).length,1);
   const data=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
   assert.equal(data['@graph'].find(x=>x['@type']==='BlogPosting')?.headline,guide.title);
   for(const path of guide.related)assert.equal((await request(path,{method:'HEAD'})).status,200,path);
  }
 });
});
