import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID,createHmac} from 'node:crypto';
import {register,lookupHosted} from '../leads.mjs';

test('os pedidos hospedados exigem confirmação do CRM e mantêm a referência em novas tentativas',async t=>{
  const previous=process.env.APITO_SITE_LEADS_TOKEN;
  const token=randomUUID();
  process.env.APITO_SITE_LEADS_TOKEN=token;
  t.after(()=>{
    if(previous===undefined) delete process.env.APITO_SITE_LEADS_TOKEN;
    else process.env.APITO_SITE_LEADS_TOKEN=previous;
  });
  const sent=[];
  const payload={pedido:randomUUID(),nome:'Pessoa teste',telefone:'11900000000',servico:'Evento corporativo',
    empresa:'Empresa teste',cidade:'Campinas',data:'2027-09-01',mensagem:'Olá',ciente:'sim',form:'contato',
    utm_campaign:'evento',landing:'/shows/',referrer:'https://www.google.com.br/',fbclid:'privado'};
  const request=t.mock.method(globalThis,'fetch',async(url,{headers,body})=>{
    assert.equal(url,'https://crm-apito.vercel.app/api/website-leads');
    assert.equal(headers.Authorization,undefined);
    assert.equal(headers['x-apito-signature'],createHmac('sha256',token)
      .update('v1:website-leads:'+headers['x-apito-time']+':'+body).digest('hex'));
    sent.push(JSON.parse(body));
    return Response.json({id:1,dealId:7});
  });
  const first=await register(null,payload);
  assert.equal(first.status,201);
  assert.equal((await register(null,payload)).protocolo,first.protocolo);
  assert.equal(lookupHosted(first.protocolo),true);
  assert.equal(lookupHosted(first.protocolo.split('.')[0]+'.'+'0'.repeat(32)),false);
  assert.equal(sent[0].reference,sent[1].reference);
  assert.deepEqual(sent[0].attribution,{utm_campaign:'evento',referrer_host:'www.google.com.br',click_signals:['fbclid']});
  assert.equal(sent[0].company,payload.empresa);
  assert.equal(sent[0].attendance,payload.cidade);
  assert.equal(sent[0].eventDate,payload.data);
  assert.equal(sent[0].message,payload.mensagem);
  const tracked={...payload,ad_id:'123',ad_group_id:'234',ad_user_data:'GRANTED',fbclid_at:String(Date.now())};
  const consented=await register(null,tracked);
  assert.equal(first.eventId,consented.eventId);
  assert.notEqual(first.eventId,first.protocolo);
  assert.equal(sent.at(-1).attribution.fbclid,'privado');
  assert.equal(sent.at(-1).attribution.ad_id,'123');
  await register(null,{...tracked,ad_user_data:'DENIED'});
  assert.equal(sent.at(-1).attribution.fbclid,undefined);
  assert.equal(sent.at(-1).attribution.fbclid_at,undefined);
  request.mock.mockImplementation(async()=>Response.json({}));
  assert.equal((await register(null,payload)).status,503);
});

import {guardRequest,safeFields,siteHeaders} from '../form-security.mjs';
test('origem, campos e rajada de solicitações',()=>{
  const request={headers:{origin:'https://www.apitodemestre.com.br',host:'www.apitodemestre.com.br','x-vercel-forwarded-for':'192.0.2.1'}};
  for(let i=0;i<15;i++)assert.equal(guardRequest(request,true,1000),0);
  assert.equal(guardRequest(request,true,1000),429);
  assert.equal(guardRequest(request,true,5000),0);
  request.headers['x-vercel-forwarded-for']='192.0.2.2';
  request.headers.origin='https://example.invalid';
  assert.equal(guardRequest(request,true),403);
  request.headers.origin='null';
  assert.equal(guardRequest(request,true),403);
  request.headers['content-length']='25000';
  assert.equal(guardRequest(request,true),413);
  assert.equal(safeFields({nome:'Pessoa',mensagem:'linha 1\nlinha 2'}),true);
  for(const fields of [{website:'spam'},{nome:'abc\ndef'},{nome:{}},{outro:'campo'}])assert.equal(safeFields(fields),false);
  const headers=new Map();
  siteHeaders({setHeader:(k,v)=>headers.set(k,v)});
  assert.match(headers.get('Content-Security-Policy'),/frame-ancestors 'none'/);
  assert.match(headers.get('Content-Security-Policy'),/script-src 'self';/);
});
