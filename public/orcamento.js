(()=>{const query=new URLSearchParams(location.search);
const keys=['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id','campaign_id','gclid','gbraid','wbraid','msclkid','fbclid'];
let origin={};try{origin=JSON.parse(sessionStorage.getItem('apito-origem')||'{}')}catch{}
if(!origin.landing||keys.some(k=>query.has(k))){
 origin={landing:location.pathname};
 try{if(document.referrer)origin.referrer=new URL(document.referrer).origin}catch{}
 for(const k of keys)if(query.has(k))origin[k]=query.get(k).slice(0,400);
 try{sessionStorage.setItem('apito-origem',JSON.stringify(origin))}catch{}
}
// Os eventos ficam disponíveis para o gerenciador de tags na migração.
// A prévia não carrega scripts de analytics nem inclui dados de contato.
const track=event=>(window.dataLayer??=[]).push({event});
document.addEventListener('click',e=>{
 const link=e.target.closest?.('a[href]');
 if(link?.hostname==='wa.me')track('whatsapp_click');
});
const contactPage = Boolean(document.querySelector('main #quote'));
if(!location.pathname.startsWith('/pedido-salvo/')&&document.querySelector('main')&&document.title.indexOf('Página não encontrada')<0){
 const dialog=document.createElement('dialog');
 dialog.className='invite';dialog.setAttribute('aria-labelledby','invite-title');
 dialog.innerHTML=`<div class="invite-photo"><img src="/media/batucada.webp" alt="Apresentação de samba com dança e percussão"></div><button class="invite-x" aria-label="Fechar convite" type="button">×</button><form id="invite-quote" class="invite-body" method="post" action="/api/orcamentos"><h2 id="invite-title">Que tal levar essa <em>experiência</em> para sua equipe?</h2><p>Conte quem você é e qual evento está planejando.</p><label>Seu nome<input name="nome" autocomplete="name" required minlength="2" maxlength="100"></label><label>WhatsApp com DDD<input name="telefone" type="tel" autocomplete="tel" required maxlength="25" placeholder="(11) 99999-9999"><small data-error="telefone"></small></label><label>Qual experiência procura?<select name="servico" required><option value="">Selecione</option><option>Dinâmica de team building</option><option>Palestra motivacional</option><option>Evento corporativo</option><option>Escola de samba</option><option>Banda para festas</option><option>Outra experiência</option></select></label><label class="invite-consent"><input name="ciente" type="checkbox" value="sim" required><span>Li a <a href="/politica-de-privacidade/" target="_blank" rel="noopener">política de privacidade</a> e autorizo contato sobre o evento.</span></label><input type="hidden" name="pedido"><div class="invite-status" role="status"></div><button class="primary-ap" type="submit">Solicitar orçamento ↗</button><small>Seu pedido é confirmado após o registro.</small></form>`;
 document.body.append(dialog);dialog.querySelector('[name=pedido]').value=crypto.randomUUID();
 dialog.querySelector('.invite-x').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}};
 let seen=false;try{seen=sessionStorage.getItem('apito-convite')==='1'}catch{}
 function show(){
  try{if(sessionStorage.getItem('apito-convite')==='1')return;}catch{}
 if(seen||document.querySelector('#wa-panel:not([hidden])'))return;
  if(document.hidden||document.querySelector('dialog[open], .ap-mobile-nav:not([hidden])')||/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName)){setTimeout(show,1000);return;}
  dialog.showModal();seen=true;try{sessionStorage.setItem('apito-convite','1')}catch{}
 }
 document.addEventListener('click',event=>{
  const link=event.target.closest?.('a[href]');
  if(!link||link.origin!==location.origin||link.pathname.replace(/\/$/,'')!=='/contato'||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  if(!link.matches('.ap-talk') && link.textContent.trim().toLowerCase()==='contato')return;
  event.preventDefault();
  if(!dialog.open)dialog.showModal();
  seen=true;
  try{sessionStorage.setItem('apito-convite','1')}catch{}
 });
 if(!contactPage)setTimeout(show,5000);
}
const panel=document.querySelector('#wa-panel'), launcher=document.querySelector('.wa-launch');
let opener=launcher;
if(panel&&launcher){
 function toggle(open){
  panel.hidden=!open;launcher.setAttribute('aria-expanded',String(open));
  if(open){
   try{sessionStorage.setItem('apito-convite','1')}catch{}
   panel.querySelector('[name=nome]').focus({preventScroll:true});
  }else opener.focus({preventScroll:true});
 }
 document.addEventListener('click',e=>{
  const link=e.target.closest?.('a[href]');
  if(link?.hostname==='wa.me'&&link.pathname==='/5511978426658'&&!e.ctrlKey&&!e.metaKey){
   e.preventDefault();opener=link;toggle(panel.hidden||link!==launcher);
  }else if(e.target.closest('.wa-close'))toggle(false);
  else if(!panel.hidden&&!panel.contains(e.target)){panel.hidden=true;launcher.setAttribute('aria-expanded','false');}
 });
 launcher.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();launcher.click();}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)toggle(false);});
 panel.querySelector('[name=pedido]').value=crypto.randomUUID();
}
for(const form of document.querySelectorAll('#quote,#invite-quote,.wa-form')){
const whatsapp=form.classList.contains('wa-form');
if(!form.elements.namedItem('website')){
 const trap=document.createElement('input');
 trap.name='website';trap.hidden=true;trap.tabIndex=-1;trap.autocomplete='off';trap.setAttribute('aria-hidden','true');
 form.append(trap);
}
const capture={form:whatsapp?'whatsapp':form.id==='quote'?'contato':'popup'};
for(const k of [...keys,'referrer','landing'])if(typeof origin[k]==='string')capture[k]=origin[k];
for(const [k,v] of Object.entries(capture)){const el=document.createElement('input');el.type='hidden';el.name=k;el.value=v;form.append(el);}
const status=form.querySelector(whatsapp?'.wa-status':'#quote-status,.invite-status');const send=form.querySelector('button[type=submit]');const original=send.innerHTML;
form.addEventListener('submit',async e=>{
 e.preventDefault();if(send.disabled)return;send.disabled=true;send.textContent='Salvando…';status.textContent='';
 form.querySelectorAll('[data-error]').forEach(x=>x.textContent='');
 try{const response=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form))),signal:AbortSignal.timeout(15000)});
 const data=await response.json();
 if(!response.ok||!data.protocolo){for(const [k,v] of Object.entries(data.fields||{})){const el=form.querySelector('[data-error="'+CSS.escape(k)+'"]');if(el)el.textContent=v;}throw Error(Object.values(data.fields||{}).join(' ')||data.error||'O pedido ainda não foi confirmado. Tente novamente.');}
 track('generate_lead');
 if(whatsapp){
  const v=Object.fromEntries(new FormData(form));
  form.querySelector('[name=pedido]').value=crypto.randomUUID();
  const message='Olá, equipe Apito de Mestre! Meu nome é '+v.nome.trim()+'. Tenho interesse em '+v.servico+(v.pessoas?' para '+v.pessoas+' pessoas':'')+'. Meu WhatsApp é '+v.telefone.trim()+'.';
  send.disabled=false;send.innerHTML=original;
  location.assign('https://wa.me/5511978426658?text='+encodeURIComponent(message));return;
 }
 location.assign('/pedido-salvo/' +encodeURIComponent(data.protocolo)+'/');
 }catch(err){status.textContent=err instanceof TypeError||err.name==='TimeoutError'?'A conexão falhou. Seus dados continuam no formulário. Tente novamente.':err.message;send.disabled=false;send.innerHTML=original;}
});}
})();
