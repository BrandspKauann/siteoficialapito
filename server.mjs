import {applyPhotos,photosFor} from './fotografias.mjs';
import http from 'node:http';
import {readFileSync,existsSync,statSync,createReadStream} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import guias from './data/guias-editoriais.json' with { type: 'json' };
import {home,homeFaq} from './views.mjs';
import {aboutImages} from './quem-somos.mjs';
import {guideImages,serviceGuides} from './guias-servicos.mjs';
import {podcastCatalog,createPodcastCache,readArchive} from './podcast.mjs';
import {podcastPage} from './podcast-page.mjs';
import {frame,archive,groupPage,content,contactPage,isPost} from './pages.mjs';
import {cleanPath,esc,groups,homepage,contact,blog,directory} from './catalog.mjs';
import {siteHeaders,guardRequest} from './form-security.mjs';
import {openLeads,register,lookupHosted} from './leads.mjs';

const root=path.dirname(fileURLToPath(import.meta.url));
const port=Number(process.env.PORT||4173);
const hosted = Boolean(process.env.VERCEL);
const origin = hosted ? new URL(process.env.SITE_URL || 'https://'+(process.env.VERCEL_PROJECT_PRODUCTION_URL && process.env.VERCEL_ENV==='production' ? process.env.VERCEL_PROJECT_PRODUCTION_URL : process.env.VERCEL_URL)).origin : 'http://localhost:'+port;
const indexable = process.env.VERCEL_ENV==='production' && Boolean(process.env.SITE_URL);
const container=process.env.GTM_CONTAINER_ID?.trim()||'';
const measure=hosted && indexable && origin==='https://www.apitodemestre.com.br' && /^GTM-[A-Z0-9]{5,12}$/.test(container);
const pixelId=process.env.META_PIXEL_ID?.trim()||'';
const pixelAttribute=/^[1-9]\d{5,19}$/.test(pixelId)?' data-pixel="'+pixelId+'"':'';
const trackingHead=measure?'<link rel="stylesheet" href="/medicao.css"><script src="/medicao.js" data-container="'+container+'"'+pixelAttribute+' defer></script>':'';
const robots = indexable ? 'index, follow' : 'noindex, nofollow';
const publicDir=path.join(root,'public');
const rows=JSON.parse(readFileSync(path.join(root,'data/pages.json'),'utf8').replace(/^\uFEFF/,''));
const hatStory=rows.find(p=>p.path==='/conheca-a-historia-do-chapeu/');
if(hatStory)hatStory.description='Conheça a história do chapéu e sua relação com o samba. A Apito de Mestre realiza shows e treinamentos musicais. Não vendemos chapéus ou acessórios.';
const privacy=rows.find(p=>p.path==='/politica-de-privacidade/');
if(measure&&privacy)privacy.sections.push({heading:'Preferências de medição de campanhas',text:
 'Com sua permissão, usamos cookies, identificadores de clique e dados do pedido, como valor da venda e data, para medir o resultado das campanhas no Google e na Meta. A autorização de contato é independente. Você pode pedir uma proposta mesmo recusando a medição. A opção Preferências de medição no rodapé permite mudar sua escolha para as próximas visitas neste navegador. Para solicitações sobre dados já enviados, escreva para contato@apitodemestre.com.br.'});
const map=new Map();
for(const p of rows){const key=cleanPath(p.path);if(key)map.set(key,{...p,path:key});}
for(const guide of guias){
  const key=cleanPath(guide.path);
  if(!key||map.has(key))throw new Error('URL editorial inválida ou duplicada: '+guide.path);
  map.set(key,{...guide,path:key});
}
for(const p of [homepage,contact,blog,directory,...Object.entries(groups).map(([path,g])=>({path,title:g.title,description:g.desc,type:'hub'}))]){
  map.set(p.path,{...map.get(p.path),...p});
}
const pages=[...map.values()];
for(const page of pages)applyPhotos(page);
const podcastSeed=podcastCatalog(map.get('/podcast/'));
const podcast=(indexable||process.env.APITO_PODCAST_LIVE==='1')?createPodcastCache(podcastSeed,fetch,Date.now,readArchive):async()=>podcastSeed;
const redirectsFile=path.join(root,'data/redirects.json');
const redirects=Object.fromEntries(Object.entries(existsSync(redirectsFile)?JSON.parse(readFileSync(redirectsFile,'utf8')):{}).map(([from,to])=>[cleanPath(from),to]));
const assetMapFile=path.join(root,'data/media-acervo.json');
const assetMap=existsSync(assetMapFile)?JSON.parse(readFileSync(assetMapFile,'utf8')):{};
const publicImages=new Map(Object.entries(assetMap).map(([source,destination])=>[new URL(source).pathname,destination]));
for(const guide of guias){
  for(const path of guide.categoryPaths||[]){
    const category=map.get(cleanPath(path));
    if(category?.type==='category')category.related=[...new Set([guide.path,...(category.related||[])])];
  }
  for(const path of guide.related||[]){
    const original=map.get(cleanPath(path));
    if(isPost(original))original.related=[...new Set([guide.path,...(original.related||[])])];
  }
}
for(const tag of pages.filter(t=>['category','tag'].includes(t.type))){
  for(const slug of tag.related||[]){
    const item=map.get(cleanPath(slug));
    if(item)(item.topics??=[]).push(tag);
  }
}
const posts=pages.filter(isPost).sort((a,b)=>String(b.published||b.updated||'').localeCompare(String(a.published||a.updated||'')));
const originalIndex=map.get(blog.path)?.related||[];
const blogIndex=originalIndex.length?originalIndex.map(key=>map.get(cleanPath(key))).filter(Boolean):posts;
const blogEntries=[...new Set([...guias.map(g=>map.get(cleanPath(g.path))),...blogIndex,...posts])]
  .filter(p=>isPost(p)&&!p.noindex);
map.get(blog.path).services=blogIndex.filter(p=>!isPost(p)&&!p.noindex);
const xmlHead='<?xml version="1.0" encoding="UTF-8"?>';
const sitemaps=new Map();
for(const page of pages.filter(p=>!p.noindex)){const name=page.sitemap||'page-sitemap.xml';if(!sitemaps.has(name))sitemaps.set(name,[]);sitemaps.get(name).push(page);}
// Index only photographs actually displayed in a page's own content.
const pictures={};
const localImage=src=>src?.startsWith('/media/')||src?.startsWith('/acervo/')?src:assetMap[src];
for(const page of pages){
  const photo=photosFor(page.path);
  const images=[photo.cover?.src || (isPost(page)?localImage(page.image):undefined),
    ...(page.sections||[]).map(s=>localImage(s.image))].filter(Boolean);
  if(images.length)pictures[page.path]=[...new Set(images)];
}
pictures['/']=['/media/capa-vivencia.webp','/media/capa-ritmo.webp','/media/capa-palco.webp','/media/capa-encontro.webp',
  ...Object.values(photosFor('/')).map(f=>f.src),'/media/samba-ritmo.jpg','/media/samba-chocalho.jpg','/media/samba-tambor.jpg'];
pictures['/quem-somos/']=aboutImages;
pictures['/podcast/']=['/media/palestras.webp'];
for(const [route,guide] of Object.entries(serviceGuides))pictures[route]=guideImages(guide,photosFor(route));
const abs=pathname=>new URL(pathname,origin).href;
const day=d=>/^\d{4}-\d{2}-\d{2}/.test(d||'')?d.slice(0,10):'';
const db=hosted ? null : openLeads(process.env.APITO_LEAD_DIR||path.join(root,'.local'));
const mime={'.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.avif':'image/avif','.svg':'image/svg+xml','.ico':'image/x-icon','.woff2':'font/woff2','.woff':'font/woff','.mp4':'video/mp4','.webm':'video/webm'};
function doc(p,body,canonicalPath=p.path){
  const url=abs(canonicalPath);
  const pageTitle=p.path===blog.path?'Blog sobre liderança, eventos e samba':p.title;
  const title=p.path==='/'?homepage.title:pageTitle+' | Apito de Mestre';
  const desc=p.description||p.title;const id=abs('/')+'#organizacao';
  const web={'@type':'WebSite','@id':abs('/')+'#site',url:abs('/'),name:'Apito de Mestre',inLanguage:'pt-BR',publisher:{'@id':id}};
  const org={'@type':'Organization','@id':id,name:'Apito de Mestre',url:abs('/'),logo:abs('/media/logo.webp'),telephone:'+5511978426658',email:'contato@apitodemestre.com.br',sameAs:['https://www.instagram.com/apitodemestre/','https://www.youtube.com/ApitodeMestre','https://www.linkedin.com/company/apito-de-mestre-entretenimento/']};
  const primary={'@type':p.path==='/contato/'?'ContactPage':p.path==='/quem-somos/'?'AboutPage':p.type==='blog'||p.type==='hub'||['category','author','tag'].includes(p.type)?'CollectionPage':'WebPage','@id':url+'#pagina',url,name:p.title,description:desc,inLanguage:'pt-BR',isPartOf:{'@id':web['@id']}};
  const guide=serviceGuides[p.path];
  const image=abs(p.path==='/'?'/media/apito-de-mestre-social.jpg':pictures[p.path]?.[0]||'/media/apito-de-mestre-social.jpg');
  const graph=[org,web,primary];
  const isEditorial=isPost(p)||p.path===blog.path;
  const stylesheets=p.path==='/podcast/' ? ['podcast.css'] : guide ? ['quem-somos.css','guias-servicos.css'] : p.path==='/quem-somos/' ? ['quem-somos.css'] : isEditorial ? ['editorial.css'] : [];
  const editorialStyle=stylesheets.map(name=>'<link rel="stylesheet" href="/'+name+'">').join('');
  const faq=p.path==='/' ? homeFaq : guide?.faq;
  if(faq)graph.push({'@type':'FAQPage','@id':url+'#perguntas',mainEntity:faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))});
  if(p.path!=='/'){
    const trail=[['Início',abs('/')]];
    if(isPost(p))trail.push(['Blog',abs(blog.path)]);
    trail.push([p.title,url]);
    graph.push({'@type':'BreadcrumbList',itemListElement:trail.map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))});
  }
  if(isPost(p))graph.push({'@type':'BlogPosting',mainEntityOfPage:{'@id':primary['@id']},headline:p.title,publisher:{'@id':id},image,...(p.author?{author:{'@type':/^(redação|equipe|apito)/i.test(p.author)?'Organization':'Person',name:p.author}}:{}),...(day(p.updated)?{dateModified:day(p.updated)}:{}),...(day(p.published)?{datePublished:day(p.published)}:{})});
  return '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(title)+'</title><meta name="description" content="'+esc(desc)+'"><meta name="robots" content="'+robots+'"><link rel="canonical" href="'+esc(url)+'"><meta property="og:locale" content="pt_BR"><meta property="og:type" content="'+(isPost(p)?'article':'website')+'"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(desc)+'"><meta property="og:url" content="'+esc(url)+'"><meta property="og:image" content="'+esc(image)+'"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="'+esc(image)+'">'+(p.path==='/'?'<meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Logo da Apito de Mestre">':'')+'<link rel="icon" href="/media/logo.webp"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/interior.css">'+editorialStyle+(p.path==='/'?'<link rel="preload" as="image" media="(min-width:641px)" href="/media/capa-vivencia.webp" fetchpriority="high"><link rel="preload" as="image" media="(max-width:640px)" href="/media/capa-vivencia-mobile.webp" fetchpriority="high">':'')+'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')+'</script>'+(['/erro/','/pedido-salvo/'].includes(p.path)?'':trackingHead)+'<script src="/site.js" defer></script><script src="/orcamento.js" defer></script></head><body>'+body+'</body></html>';
}
function send(res,status,type,body,head=false){res.writeHead(status,{'Content-Type':type,'Content-Length':Buffer.byteLength(body)});res.end(head?undefined:body);}
function errorPage(res,num,title,head=false){const p={path:'/erro/',title,description:title};send(res,num,'text/html; charset=utf-8',doc(p,frame('<div class="inner-wrap article-title"><h1>'+esc(title)+'</h1><p><a href="/mapa-do-site/">Explorar o mapa do site →</a></p></div>')),head);}
async function receive(req,res){
  res.setHeader('Cache-Control','no-store');
  const blocked=guardRequest(req,hosted);
  if(blocked){
    if(blocked===429)res.setHeader('Retry-After','4');
    const error=blocked===429?'Aguarde alguns segundos antes de tentar novamente.':'Solicitação inválida.';
    return send(res,blocked,'application/json; charset=utf-8',JSON.stringify({error}));
  }
  const type=(req.headers['content-type']||'').split(';')[0];
  if(!['application/json','application/x-www-form-urlencoded'].includes(type)){send(res,415,'application/json','{"error":"Formato inválido."}');return;}
  let bytes=0;const chunks=[];
  let input=req.body;
  if(input===undefined){
    for await(const ch of req){bytes+=ch.length;if(bytes>24000){send(res,413,'application/json','{"error":"Pedido muito grande."}');return;}chunks.push(ch);}
    input=Buffer.concat(chunks).toString();
  }
  if(Buffer.isBuffer(input))input=input.toString();
  if(Buffer.byteLength(typeof input==='string'?input:JSON.stringify(input))>24000){send(res,413,'application/json','{"error":"Pedido muito grande."}');return;}
  if(typeof input==='string'){
    try{input=type==='application/json'?JSON.parse(input):Object.fromEntries(new URLSearchParams(input));}
    catch{return send(res,400,'application/json','{"error":"Pedido inválido."}');}
  }
  const result=await register(db,input);
  if(result.status===429)res.setHeader('Retry-After','600');
  if(type==='application/json'||result.status===400){send(res,result.status,'application/json; charset=utf-8',JSON.stringify(result));return;}
  if(result.protocolo){res.writeHead(303,{Location:'/pedido-salvo/'+result.protocolo+'/'});res.end();return;}
  send(res,result.status,'text/html; charset=utf-8',doc(contact,contactPage(contact,input||{},result.fields||{},result.error)));
}
function serveAsset(req,res,file){
 const st=statSync(file),headers={'Content-Type':mime[path.extname(file).toLowerCase()]||'application/octet-stream','Cache-Control':'public, max-age=0, must-revalidate','Accept-Ranges':'bytes'};
 const etag='"'+st.size.toString(16)+'-'+Math.trunc(st.mtimeMs).toString(16)+'"';
 headers.ETag=etag;
 if(!req.headers.range && (req.headers['if-none-match']||'').split(',').some(tag=>tag.trim().replace(/^W\//,'')===etag)){
   res.writeHead(304,headers);res.end();return;
 }
 let start=0,end=st.size-1,code=200;
 if(req.headers.range){const m=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range);if(!m||Number(m[1])>end||(m[2]&&Number(m[2])<Number(m[1]))){res.writeHead(416,{'Content-Range':'bytes */'+st.size});res.end();return;}start=Number(m[1]);end=m[2]?Math.min(Number(m[2]),end):end;code=206;headers['Content-Range']='bytes '+start+'-'+end+'/'+st.size;}
 res.writeHead(code,{...headers,'Content-Length':end-start+1});
 if(req.method==='HEAD'||!st.size){res.end();return;}
 const stream=createReadStream(file,{start,end});stream.on('error',()=>res.destroy());res.on('close',()=>stream.destroy());stream.pipe(res);
}
export async function handler(req,res){
 siteHeaders(res,measure);res.setHeader('X-Robots-Tag',robots);
 try{
 const u=new URL(req.url,origin);
 if(hosted && u.searchParams.has('__sitepath')){u.pathname='/'+u.searchParams.get('__sitepath').replace(/^\/+/, '');u.searchParams.delete('__sitepath');}
 const head=req.method==='HEAD';
 if(u.pathname==='/api/orcamentos'&&req.method==='POST'){await receive(req,res);return;}
 if(!['GET','HEAD'].includes(req.method)){res.setHeader('Allow','GET, HEAD');send(res,405,'text/plain','Método inválido');return;}
 if(u.pathname==='/podcast/catalogo.json'){
   const episodes=await podcast();
   res.setHeader('Cache-Control','no-store');
   res.setHeader('X-Robots-Tag','noindex');
   send(res,200,'application/json; charset=utf-8',JSON.stringify({source:podcast.source?.()||'local',episodes}),head);
   return;
 }
 if(u.pathname==='/robots.txt'){send(res,200,'text/plain; charset=utf-8','User-agent: *\n'+(indexable?'Allow: /\nDisallow: /pedido-salvo/':'Disallow: /')+'\nSitemap: '+abs('/sitemap_index.xml')+'\n',head);return;}
 if(['/sitemap.xml','/wp-sitemap.xml','/sitemap_index.xml'].includes(u.pathname)){
 const list=[...sitemaps.keys(),...Object.keys(pictures).length?['bswpc-image-sitemap.xml']:[]];
 send(res,200,'application/xml; charset=utf-8',xmlHead+'<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+list.map(x=>'<sitemap><loc>'+esc(abs('/'+x))+'</loc></sitemap>').join('')+'</sitemapindex>',head);return;}
 if(sitemaps.has(u.pathname.slice(1))){send(res,200,'application/xml; charset=utf-8',xmlHead+'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+sitemaps.get(u.pathname.slice(1)).map(p=>'<url><loc>'+esc(abs(p.path))+'</loc>'+(day(p.updated)?'<lastmod>'+day(p.updated)+'</lastmod>':'')+'</url>').join('')+'</urlset>',head);return;}
 if(u.pathname==='/bswpc-image-sitemap.xml'){send(res,200,'application/xml; charset=utf-8',xmlHead+'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'+Object.entries(pictures).map(([p,imgs])=>'<url><loc>'+esc(abs(p))+'</loc>'+imgs.map(i=>'<image:image><image:loc>'+esc(abs(i))+'</image:loc></image:image>').join('')+'</url>').join('')+'</urlset>',head);return;}
 const file=path.resolve(publicDir,'.'+decodeURIComponent(u.pathname));
 if(file.startsWith(publicDir+path.sep)&&existsSync(file)&&statSync(file).isFile()){serveAsset(req,res,file);return;}
 const movedImage=publicImages.get(u.pathname);
 if(movedImage){res.writeHead(301,{Location:movedImage});res.end();return;}
 let key=cleanPath(u.pathname);
 if(!map.has(key)&&redirects[key]&&cleanPath(redirects[key])!==key){res.writeHead(301,{Location:redirects[key]+u.search});res.end();return;}
 if(u.searchParams.has('s')&&key==='/'){res.writeHead(302,{Location:'/mapa-do-site/?q='+encodeURIComponent(u.searchParams.get('s'))});res.end();return;}
 if(/^\/pedido-salvo\/(?:[0-9a-f-]{36}|[0-9a-f]{32}\.[0-9a-f]{32})\/$/.test(key)){
 const id=key.split('/')[2],saved=hosted ? await lookupHosted(id) : db.prepare('SELECT 1 FROM solicitacoes WHERE protocolo=?').get(id);
 if(!saved){errorPage(res,404,'Pedido não encontrado',head);return;}res.setHeader('Cache-Control','no-store');
 send(res,200,'text/html; charset=utf-8',doc({...contact,path:'/pedido-salvo/'},frame('<div class="inner-wrap article-title"><h1>Pedido salvo.</h1><p>Sua solicitação foi registrada. Protocolo '+esc(id.slice(0,8).toUpperCase())+'.</p><a class="primary-ap" href="/">Voltar ao início</a></div>')),head);return;}
 const numbered=key.match(/^(.*)\/page\/(\d+)\/$/);
 if(numbered&&map.has(numbered[1]+'/')){key=numbered[1]+'/';u.searchParams.set('pagina',numbered[2]);}
 const p=map.get(key);if(!p){errorPage(res,404,'Página não encontrada',head);return;}
 if(!u.pathname.endsWith('/')){res.writeHead(308,{Location:u.pathname+'/'+u.search});res.end();return;}
 let body;
 if(key==='/')body=home(await podcast());
 else if(key==='/podcast/'){
   body=podcastPage(p,await podcast());
   res.setHeader('X-Podcast-Source',podcast.source?.()||'local');
 }
 else if(key===contact.path)body=contactPage(contact);else if(groups[key])body=groupPage(p,map);
 else if(key===blog.path)body=archive(p,blogEntries,u);
 else if(key===directory.path)body=archive(p,pages.filter(x=>x.path!==key).sort((a,b)=>a.title.localeCompare(b.title,'pt-BR')),u,36);
 else if(['category','tag','author'].includes(p.type)){
 const links=new Set((p.related||[]).map(r=>cleanPath(typeof r==='string'?r:r.path)));
 body=archive(p,[...links].map(r=>map.get(r)).filter(Boolean),u);
 }else body=content(p,map);
 if(body==null){errorPage(res,404,'Página não encontrada',head);return;}
 const pg=Number(u.searchParams.get('pagina')||1);
 send(res,200,'text/html; charset=utf-8',doc(p,body,(p.canonicalPath||key)+(pg>1?'?pagina='+pg:'')),head);
 }catch(e){if(!res.headersSent)send(res,500,'text/plain; charset=utf-8','Não foi possível concluir. Tente novamente.');else res.destroy();console.error('Falha ao processar solicitação:',e.name);}
}
if (!hosted) http.createServer(handler).listen(port,'127.0.0.1',()=>console.log('Apito de Mestre em '+origin+' · '+map.size+' páginas.'));
