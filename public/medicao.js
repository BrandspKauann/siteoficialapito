// Basic consent mode. No third party script is requested until the visitor opts in.
(()=>{
 const id=document.currentScript?.dataset.container;
 const pixel=document.currentScript?.dataset.pixel;
 if(!/^GTM-[A-Z0-9]{5,12}$/.test(id||'') || location.hostname!=='www.apitodemestre.com.br' ||
    location.pathname.startsWith('/pedido-salvo/') || window.apitoMedicao)return;
 const key='apito-medicao-v1';
 let decision='';
 try{decision=localStorage.getItem(key)||''}catch{}
 const layer=window.dataLayer??=[];
 function command(){layer.push(arguments)}
 // A single owner for Lead. Do not install a second Pixel over an existing SDK.
 let metaReady;
 function prepareMeta(){
   if(metaReady || !/^[1-9]\d{5,19}$/.test(pixel||'') || window.fbq || window._fbq)return;
   const fbq=function(){
     if(fbq.callMethod)fbq.callMethod.apply(fbq,arguments);
     else fbq.queue.push(arguments);
   };
   Object.assign(fbq,{push:fbq,loaded:true,version:'2.0',queue:[]});
   window.fbq=window._fbq=fbq;
   metaReady=new Promise(resolve=>{
     const script=document.createElement('script');
     script.async=true;
     script.referrerPolicy='origin';
     script.src='https://connect.facebook.net/en_US/fbevents.js';
     script.onerror=()=>resolve(false);
     script.onload=()=>{
       if(decision!=='GRANTED'||window.fbq!==fbq||typeof fbq.callMethod!=='function')return resolve(false);
       try{
         fbq('set','autoConfig',false,pixel);
         fbq('init',pixel);
         resolve(true);
       }catch{resolve(false)}
     };
     document.head.append(script);
   });
   window.apitoMetaLead=eventId=>new Promise(resolve=>{
     if(decision!=='GRANTED'||!/^[a-f0-9]{32}$/.test(eventId))return resolve();
     // A slow or blocked SDK must never hold the receipt or WhatsApp navigation.
     let expired=false;
     const timer=setTimeout(()=>{expired=true;resolve()},1100);
     const done=()=>{clearTimeout(timer);resolve()};
     metaReady.then(ready=>{
       if(!ready||expired||decision!=='GRANTED'||window.fbq!==fbq)return done();
       fbq('trackSingle',pixel,'Lead',{},{eventID:eventId});
       setTimeout(done,200);
     }).catch(done);
   });
 }
 command('consent','default',{ad_storage:'denied',analytics_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
 function activate(){
   command('consent','update',{ad_storage:'granted',analytics_storage:'granted',ad_user_data:'granted',ad_personalization:'denied'});
   prepareMeta();
   if(document.querySelector('script[data-apito-gtm]')||window.google_tag_manager?.[id])return;
   layer.push({'gtm.start':Date.now(),event:'gtm.js'});
   const script=document.createElement('script');
   script.async=true;
   script.dataset.apitoGtm=id;
   script.src='https://www.googletagmanager.com/gtm.js?id='+id;
   document.head.append(script);
 }
 const panel=document.createElement('section');
 panel.className='ap-measure';
 panel.setAttribute('aria-label','Preferências de medição');
 panel.innerHTML='<p>Podemos usar cookies e identificadores de cliques para medir visitas, pedidos e vendas com Google e Meta? Sua escolha é opcional. <a href="/politica-de-privacidade/">Saiba mais</a></p><div><button type="button" data-value="DENIED">Recusar</button><button type="button" data-value="GRANTED">Permitir medição</button></div>';
 const settings=document.createElement('button');
 settings.type='button';settings.className='ap-settings';settings.textContent='Preferências de medição';
 settings.onclick=()=>{panel.hidden=false;panel.querySelector('button').focus()};
 document.body.append(panel);
 (document.querySelector('footer')||document.body).append(settings);
 window.apitoMedicao=()=>decision==='GRANTED';
 panel.addEventListener('click',e=>{
   const next=e.target.dataset.value;
   if(!next)return;
   const previous=decision;
   decision=next;
   try{localStorage.setItem(key,decision)}catch{}
   panel.hidden=true;
   if(next==='GRANTED'&&previous!==next)activate();
   document.dispatchEvent(new Event('apito-consent'));
   if(next==='DENIED'&&previous==='GRANTED'){
     if(metaReady)try{window.fbq('consent','revoke')}catch{}
     command('consent','update',{ad_storage:'denied',analytics_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
     location.reload();
   }
 });
 panel.hidden=['DENIED','GRANTED'].includes(decision);
 if(decision==='GRANTED')activate();
})();
