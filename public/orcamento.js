(()=>{const query=new URLSearchParams(location.search);
const clickKeys=['gclid','gbraid','wbraid','msclkid','fbclid'];
const permitted=()=>window.apitoMedicao?.()===true;
for(const [key,alternatives] of Object.entries({
 campaign_id:['campaignid','gad_campaignid'],ad_group_id:['adgroupid','adgroup_id','adset_id','adsetid'],ad_id:['creative','adid']
})){
 const value=[key,...alternatives].map(k=>query.get(k)).find(v=>/^[1-9]\d{0,24}$/.test(v||''));
 if(value)query.set(key,value);
}
const keys=['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id','campaign_id','ad_group_id','ad_id',...clickKeys];
let origin={};try{origin=JSON.parse(sessionStorage.getItem('apito-origem')||'{}')}catch{}
if(!origin||typeof origin!=='object')origin={};
if(!origin.landing||keys.some(k=>query.has(k))){
 origin={landing:location.pathname};
 try{if(document.referrer)origin.referrer=new URL(document.referrer).origin}catch{}
 for(const k of keys){
  const v=query.get(k);
  if(!v||/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(v)||/^\{.+\}$/.test(v))continue;
  if(clickKeys.includes(k)&&!/^[a-zA-Z0-9_.~-]{1,512}$/.test(v))continue;
  origin[k]=v.slice(0,clickKeys.includes(k)?512:400);
 }
 if(origin.fbclid)origin.fbclid_at=String(Date.now());
}
function persist(){
 const saved={...origin};
 if(!permitted()){
  for(const key of clickKeys)if(saved[key])saved[key]='!';
  delete saved.fbclid_at;
 }
 try{sessionStorage.setItem('apito-origem',JSON.stringify(saved))}catch{}
}
persist();
document.addEventListener('apito-consent',persist);
function track(event){
 if(permitted())(window.dataLayer??=[]).push({event});
}
const recordedLeads=new Set();
function recorded(data,form,consentAtSubmit){
 const event_id=data.eventId||form.elements.pedido.value;
 if(!consentAtSubmit||!permitted()||!event_id||recordedLeads.has(event_id))return;
 recordedLeads.add(event_id);
 try{
  const key='apito-lead:'+event_id;
  if(sessionStorage.getItem(key))return;
  sessionStorage.setItem(key,'1');
 }catch{}
 const meta=Promise.resolve().then(()=>window.apitoMetaLead?.(data.eventId)).catch(()=>{});
 const gtm=new Promise(resolve=>{
  const done=()=>{clearTimeout(timer);resolve()};
  const timer=setTimeout(done,1100);
  try{
   (window.dataLayer??=[]).push({event:'generate_lead',event_id,transaction_id:event_id,
    form_type:form.elements.namedItem('form').value,eventCallback:done,eventTimeout:1000});
  }catch{done()}
 });
 return Promise.all([gtm,meta]);
}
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
 if(!contactPage&&location.pathname!=='/conheca-a-historia-do-chapeu/')setTimeout(show,5000);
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
// Register last so opening the in-page form is not counted as leaving for WhatsApp.
document.addEventListener('click',e=>{
 if(!e.defaultPrevented && e.target.closest?.('a[href]')?.hostname==='wa.me')track('whatsapp_click');
},{passive:true});
for(const form of document.querySelectorAll('#quote,#invite-quote,.wa-form')){
const whatsapp=form.classList.contains('wa-form');
if(form.id!=='quote'){
 const extra=document.createElement('details');
 extra.className='quote-extra';
 extra.innerHTML='<summary>Dados do evento (opcional)</summary>'+
  '<label>Empresa<input name="empresa" autocomplete="organization" maxlength="160"></label>'+
  '<label>Cidade do evento<input name="cidade" maxlength="100"></label>'+
  '<label>Data prevista<input name="data" type="date"></label>'+
  (whatsapp?'':'<label>Participantes<input name="pessoas" type="number" min="1" max="999999"></label>');
 form.querySelector('[name=ciente]').closest('label').before(extra);
}
if(!form.elements.namedItem('website')){
 const trap=document.createElement('input');
 trap.name='website';trap.hidden=true;trap.tabIndex=-1;trap.autocomplete='off';trap.setAttribute('aria-hidden','true');
 form.append(trap);
}
const capture={form:whatsapp?'whatsapp':form.id==='quote'?'contato':'popup'};
for(const k of [...keys,'referrer','landing'])if(!clickKeys.includes(k)&&typeof origin[k]==='string')capture[k]=origin[k];
for(const [k,v] of Object.entries(capture)){const el=document.createElement('input');el.type='hidden';el.name=k;el.value=v;form.append(el);}
const status=form.querySelector(whatsapp?'.wa-status':'#quote-status,.invite-status');const send=form.querySelector('button[type=submit]');const original=send.innerHTML;
form.addEventListener('submit',async e=>{
 e.preventDefault();if(send.disabled)return;send.disabled=true;send.textContent='Salvando…';status.textContent='';
 form.querySelectorAll('[data-error]').forEach(x=>x.textContent='');
 try{
 const payload=Object.fromEntries(new FormData(form));
 payload.ad_user_data=permitted()?'GRANTED':'DENIED';
 for(const k of clickKeys)if(origin[k])payload[k]=permitted()?origin[k]:'!';
 if(permitted()&&origin.fbclid_at)payload.fbclid_at=origin.fbclid_at;
 const response=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(15000)});
 const data=await response.json();
 if(!response.ok||!data.protocolo){for(const [k,v] of Object.entries(data.fields||{})){const el=form.querySelector('[data-error="'+CSS.escape(k)+'"]');if(el)el.textContent=v;}throw Error(Object.values(data.fields||{}).join(' ')||data.error||'O pedido ainda não foi confirmado. Tente novamente.');}
 await recorded(data,form,payload.ad_user_data==='GRANTED');
 if(whatsapp){
  track('whatsapp_click');
  const v=Object.fromEntries(new FormData(form));
  form.querySelector('[name=pedido]').value=crypto.randomUUID();
  // Never share the signed receipt or advertising IDs in WhatsApp.
  const ref=/^([a-f0-9]{32})[.][a-f0-9]{32}$/.exec(data.protocolo)?.[1];
  const message='Olá, equipe Apito de Mestre! Meu nome é '+v.nome.trim()+'. Tenho interesse em '+v.servico+(v.pessoas?' para '+v.pessoas+' pessoas':'')+'. Meu WhatsApp é '+v.telefone.trim()+'.'+(ref?'\nRef: AP-'+ref:'');
  send.disabled=false;send.innerHTML=original;
  location.assign('https://wa.me/5511978426658?text='+encodeURIComponent(message));return;
 }
 location.assign('/pedido-salvo/' +encodeURIComponent(data.protocolo)+'/');
 }catch(err){status.textContent=err instanceof TypeError||err.name==='TimeoutError'?'A conexão falhou. Seus dados continuam no formulário. Tente novamente.':err.message;send.disabled=false;send.innerHTML=original;}
});}
})();
