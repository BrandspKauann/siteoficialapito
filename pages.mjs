import {readFileSync,existsSync} from 'node:fs';
import { randomUUID } from 'node:crypto';
import {groups,services,esc,cleanPath} from './catalog.mjs';
import {header,footer} from './views.mjs';
import {aboutPage} from './quem-somos.mjs';
import {serviceGuides,servicePage} from './guias-servicos.mjs';
import {articleLayout,blogLayout} from './editorial.mjs';

const credits=JSON.parse(readFileSync(new URL('./media-fontes.json',import.meta.url),'utf8'));
const archiveFile=new URL('./data/media-acervo.json',import.meta.url);
const archived=existsSync(archiveFile)?JSON.parse(readFileSync(archiveFile,'utf8').replace(/^\uFEFF/,'')):{};
const localAlt=file=>esc(credits[file]?.alt||'');
function media(raw){
  if(!raw)return '';
  if(/^\/(?:media|acervo)\/[a-z\d_-]+\.webp$/i.test(raw))return raw;
  try{const url=new URL(raw);return ['apitodemestre.com.br','www.apitodemestre.com.br'].includes(url.hostname)&&url.protocol==='https:'&&url.pathname.startsWith('/wp-content/uploads/')?(archived[raw]||''):'';}catch{return '';}
}
export const frame=(body)=>header(false)+'<main id="conteudo" class="inner-main">'+body+'</main>'+footer();
export const isPost=p=>['post','article'].includes(p?.type);
const ahref=(url,label)=>'<a href="'+esc(url)+'">'+esc(label)+'</a>';
export function crumbs(title,parent){
  return '<nav class="bread" aria-label="Caminho da página">'+ahref('/','Início')+'<i>/</i>'+(parent?ahref(parent.path,parent.title)+'<i>/</i>':'')+'<span>'+esc(title)+'</span></nav>';
}
function cta(){
  return '<aside class="event-call"><div><h2>Vamos planejar seu evento?</h2><p>Conte o que você tem em mente para a sua equipe.</p></div><a class="primary-ap" href="/contato/">Solicitar proposta <span aria-hidden="true">↗</span></a></aside>';
}
const card=(p,i=0)=>'<a class="topic-tile" href="'+esc(p.path)+'"><div><h3>'+esc(p.title)+'</h3>'+(p.description?'<p>'+esc(p.description)+'</p>':'')+'</div><span aria-hidden="true">↗</span></a>';
export function groupPage(p,map){
  const guide=serviceGuides[p.path];
  if(guide)return frame(servicePage(guide,groups[p.path],crumbs(groups[p.path].label),map));
  const g=groups[p.path];return frame('<div class="inner-wrap">'+crumbs(g.label)+'<header class="split-title"><div><h1>'+esc(g.title)+'</h1><p>'+esc(g.desc)+'</p><a href="/contato/" class="primary-ap">Planeje seu evento ↗</a></div><img alt="'+localAlt(g.img+'.webp')+'" src="/media/'+g.img+'.webp"></header><section class="browse"><h2>Explore os formatos</h2><div class="topics">'+g.routes.filter(([,path])=>map.has(path)).map(([label,path])=>card({...map.get(path),title:label})).join('')+'</div></section>'+cta()+'</div>');
}
function safeLink(raw,map){
  try{const u=new URL(raw,'https://apitodemestre.com.br');if(!['https:','http:'].includes(u.protocol))return '';if(['apitodemestre.com.br','www.apitodemestre.com.br'].includes(u.hostname))return map?.has(cleanPath(u.pathname))?u.pathname+u.search+u.hash:u.href;return u.href;}catch{return '';}
}
function part(s,title,map,anchor=''){
  const body=Array.isArray(s.text)?s.text:[String(s.text||'')];
  const urls=(s.links||[]).filter(l=>l.label&&safeLink(l.path||l.url||l.href,map));
  return '<section'+(anchor?' id="'+esc(anchor)+'"':'')+'>'+(s.heading&&s.heading!==title?'<h2>'+esc(s.heading)+'</h2>':'')+body.flatMap(t=>t.split(/\n+/)).filter(Boolean).map(t=>'<p>'+esc(t)+'</p>').join('')+(media(s.image)?'<figure><img loading="lazy" src="'+esc(media(s.image))+'" alt="'+esc(s.imageAlt||'')+'"></figure>':'')+(urls.length?'<ul>'+urls.map(l=>'<li>'+ahref(safeLink(l.path||l.url||l.href,map),l.label)+'</li>').join('')+'</ul>':'')+'</section>';
}
export function content(p,map){
 if(p.path==='/quem-somos/')return frame(aboutPage(p,crumbs(p.title)));
 if(isPost(p)){
   const parent={path:'/blog/',title:'Blog'};
   const related=(p.related||[]).map(r=>map.get(cleanPath(typeof r==='string'?r:r.path))).filter(r=>r&&r.path!==p.path);
   return frame(articleLayout(p,{media,related,breadcrumb:crumbs(p.title,parent),section:(s,id)=>part(s,p.title,map,id),cta:cta(),authorUrl:map.has(p.authorPath)?p.authorPath:''}));
 }
 const owner=Object.entries(groups).find(([,g])=>g.routes.some(([,path])=>path===p.path));
 const parent=owner?{path:owner[0],title:owner[1].label}:null;
 const guide=serviceGuides[p.path];
 if(guide?.render)return frame(guide.render(crumbs(p.title,parent)));
 const related=(p.related||[]).map(r=>map.get(cleanPath(typeof r==='string'?r:r.path))).filter(r=>r&&r.path!==p.path);
 const img=owner?'/media/'+owner[1].img+'.webp':'';
 const sections=p.sections||[];
 const intro=p.description&&p.description!==p.title?p.description:'';
 return frame('<div class="inner-wrap">'+crumbs(p.title,parent)+'<header class="'+(img?'split-title':'article-title')+'"><div><h1>'+esc(p.title)+'</h1>'+(intro?'<p>'+esc(intro)+'</p>':'')+'</div>'+(img?'<img alt="'+(img.startsWith('/media/')?localAlt(img.slice(7)):esc(p.imageAlt||''))+'" src="'+esc(img)+'">':'')+'</header><div class="reading"><article>'+sections.map(s=>part(s,p.title,map)).join('')+(p.topics?.length?'<nav class="article-topics" aria-label="Temas relacionados">'+p.topics.slice(0,12).map(t=>ahref(t.path,t.title)).join('')+'</nav>':'')+'</article></div>'+(related.length?'<section class="browse"><h2>Continue explorando</h2><div class="topics">'+related.slice(0,6).map(card).join('')+'</div></section>':'')+(p.path.includes('privacidade')?'':cta())+'</div>');
}
const fold=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export function archive(p,entries,url,pageSize=18){
 const query=url.searchParams.get('q')?.trim().slice(0,100)||'';
 const items=entries.filter(row=>!query||fold(row.title+' '+row.description).includes(fold(query)));
 const max=Math.max(1,Math.ceil(items.length/pageSize));
 const n=Number(url.searchParams.get('pagina')||1);
 if(!Number.isInteger(n)||n<1||n>max)return null;
 const link=i=>p.path+'?'+new URLSearchParams({...query&&{q:query},pagina:String(i)});
 const nav=max>1?'<nav class="paging" aria-label="Paginação">'+(n>1?ahref(link(n-1),'← Anterior'):'')+'<span>Página '+n+' de '+max+'</span>'+(n<max?ahref(link(n+1),'Próxima →'):'')+'</nav>':'';
 if(p.path==='/blog/')return frame(blogLayout(p,{rows:items.slice((n-1)*pageSize,n*pageSize),query,n,total:items.length,media,nav}));
 return frame('<div class="inner-wrap">'+crumbs(p.title)+'<header class="article-title"><h1>'+esc(p.title)+'</h1>'+(p.description?'<p>'+esc(p.description)+'</p>':'')+'</header><form class="search-index" action="'+esc(p.path)+'"><label for="term">Buscar nesta lista</label><div><input id="term" type="search" name="q" value="'+esc(query)+'"><button class="primary-ap">Buscar</button></div></form><p class="count">'+items.length+' '+(items.length===1?'resultado':'resultados')+'</p><div class="topics">'+items.slice((n-1)*pageSize,n*pageSize).map(card).join('')+'</div>'+nav+'</div>');
}
export function contactPage(p,prior={},errors={},notice=''){
 const value=k=>esc(prior[k]||'');
 function field(k,label,type='text',opts=''){
 const error=errors[k];
 return '<label class="f-label">'+label+'<input name="'+k+'" type="'+type+'" value="'+value(k)+'" '+opts+(error?' aria-invalid="true"':'')+'><small data-error="'+k+'">'+esc(error||'')+'</small></label>';
 }
 const id=prior.pedido||randomUUID();
 return frame('<div class="inner-wrap">'+crumbs('Contato')+'<div class="contact-grid"><div class="contact-intro"><h1>Vamos planejar<br>seu <em>evento?</em></h1><p>Conte como será o encontro. A equipe da Apito ajuda a escolher a experiência e a formação musical.</p><div class="contact-links"><a href="https://wa.me/5511978426658">WhatsApp · (11) 97842-6658 ↗</a><a href="mailto:contato@apitodemestre.com.br">contato@apitodemestre.com.br ↗</a></div><img src="/media/experiencia.webp" alt="Vivência musical com a Apito de Mestre"></div><form class="quote" id="quote" action="/api/orcamentos" method="post"><h2>Solicitar orçamento</h2><p class="preview-note">Preencha os dados para solicitar sua proposta.</p><div class="fields">'+field('nome','Nome *','text','autocomplete="name" required maxlength="100"')+field('empresa','Empresa','text','autocomplete="organization" maxlength="160"')+field('telefone','WhatsApp com DDD *','tel','autocomplete="tel" required maxlength="25"')+field('email','E-mail','email','autocomplete="email" maxlength="180"')+'<label class="f-label wide">Experiência *<select name="servico" required><option value="">Selecione uma experiência</option>'+services.map(s=>'<option'+(s===prior.servico?' selected':'')+'>'+esc(s)+'</option>').join('')+'</select><small data-error="servico">'+esc(errors.servico||'')+'</small></label>'+field('pessoas','Quantas pessoas?','number','min="1" max="999999"')+field('cidade','Cidade do evento','text','maxlength="100"')+field('data','Data prevista','date')+'<label class="f-label wide">O que você imagina para o evento?<textarea rows="4" name="mensagem" maxlength="2400">'+value('mensagem')+'</textarea></label></div><div class="trap" aria-hidden="true"><input tabindex="-1" autocomplete="off" name="website" aria-label="Deixe em branco"></div><label class="agree"><input type="checkbox" required name="ciente" value="sim"'+(prior.ciente==='sim'?' checked':'')+'> <span>Li a <a href="/politica-de-privacidade/">política de privacidade</a> e autorizo contato sobre o evento.</span></label><small data-error="ciente">'+esc(errors.ciente||'')+'</small><input type="hidden" name="pedido" value="'+esc(id)+'"><div id="quote-status" role="status">'+esc(notice)+'</div><button class="primary-ap" type="submit">Enviar solicitação ↗</button></form></div></div>');
}
