import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { randomUUID, createHash, createHmac, timingSafeEqual } from 'node:crypto';
import {safeFields} from './form-security.mjs';
import { services } from './catalog.mjs';
const clicks=['gclid','gbraid','wbraid','msclkid','fbclid'];
const crmEndpoint='https://crm-apito.vercel.app/api/website-leads';
function receipt(reference,token){
  return reference+'.'+createHmac('sha256',token).update('receipt:'+reference).digest('hex').slice(0,32);
}
export function lookupHosted(id){
  const token=process.env.APITO_SITE_LEADS_TOKEN;
  return Boolean(token?.length>=32 && /^[a-f0-9]{32}\.[a-f0-9]{32}$/.test(id) &&
    timingSafeEqual(Buffer.from(id),Buffer.from(receipt(id.slice(0,32),token))));
}
async function registerCrm(key,lead){
  const token=process.env.APITO_SITE_LEADS_TOKEN;
  if(!token || token.length<32)throw Error('CRM indisponível');
  const {nome,empresa,telefone,email,servico,pessoas,cidade,data,mensagem,attribution:origin}=lead;
  // Retries keep a stable reference even when a response was lost.
  const reference=createHash('sha256').update(JSON.stringify([key,nome,telefone,email,empresa,servico,pessoas,cidade,data,mensagem])).digest('hex').slice(0,32);
  const {landing,referrer,form,...attribution}=origin;
  attribution.click_signals=clicks.filter(k=>origin[k]);
  for(const k of clicks){
    if(attribution.ad_user_data!=='GRANTED'||k==='msclkid'||!/^[a-zA-Z0-9_.~-]{1,512}$/.test(origin[k]||''))delete attribution[k];
  }
  if(!attribution.fbclid)delete attribution.fbclid_at;
  try{attribution.referrer_host=new URL(referrer).hostname;}catch{}
  const timestamp=String(Date.now());
  const body=JSON.stringify({reference,name:nome,company:empresa,phone:telefone,email,service:servico,
      attendees:pessoas,attendance:cidade,eventDate:data,message:mensagem,form,landing,attribution});
  const signature=createHmac('sha256',token).update('v1:website-leads:'+timestamp+':'+body).digest('hex');
  const response=await fetch(crmEndpoint,{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(12000),
    headers:{'Content-Type':'application/json','x-apito-time':timestamp,'x-apito-signature':signature}, body
  });
  if(response.status===429)return {status:429,error:'Já recebemos vários pedidos para este telefone. Aguarde 10 minutos antes de tentar novamente.'};
  if(!response.ok)throw Error('CRM indisponível');
  const saved=await response.json();
  if(!saved.id||(!saved.dealId && saved.review!==true))throw Error('Sem confirmação do CRM');
  return {status:201,protocolo:receipt(reference,token),eventId:createHash('sha256').update('lead:'+reference).digest('hex').slice(0,32)};
}
export function openLeads(folder){
  mkdirSync(folder,{recursive:true});
  const db = new DatabaseSync(folder+'/solicitacoes.sqlite');
  db.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS solicitacoes (protocolo TEXT PRIMARY KEY, pedido TEXT UNIQUE NOT NULL, criado_em TEXT NOT NULL, dados TEXT NOT NULL)');
  return db;
}
export function validateLead(input){
  const val = (k,n=200)=>typeof input[k]==='string'?input[k].trim().slice(0,n):'';
  const lead={nome:val('nome',100),empresa:val('empresa',160),telefone:val('telefone',25),email:val('email',180),servico:val('servico',80),pessoas:val('pessoas',8),cidade:val('cidade',100),data:val('data',10),mensagem:val('mensagem',2400)};
  const invalid={};
  if(lead.nome.length<2)invalid.nome='Informe seu nome.';
  const digits=lead.telefone.replace(/\D/g,'');
  if(digits.length<10||digits.length>15||/[^+\d ().-]/.test(lead.telefone))invalid.telefone='Informe o WhatsApp com DDD.';
  if(lead.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email))invalid.email='Confira o endereço de e-mail.';
  if(!services.includes(lead.servico))invalid.servico='Selecione uma experiência.';
  if(lead.pessoas&&!/^[1-9]\d{0,5}$/.test(lead.pessoas))invalid.pessoas='Informe um número entre 1 e 999.999.';
  if(lead.data&&(!/^\d{4}-\d{2}-\d{2}$/.test(lead.data)||isNaN(Date.parse(lead.data))||new Date(lead.data).toISOString().slice(0,10)!==lead.data))invalid.data='Confira a data do evento.';
  if(input.ciente!=='sim')invalid.ciente='Confirme que leu as informações sobre o uso dos dados.';
  const attribution={};
  for(const k of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id','campaign_id','ad_group_id','ad_id','landing','referrer','form']){const v=val(k,400);if(v)attribution[k]=v;}
  for(const k of clicks)if(input[k] && input[k].length<=512)attribution[k]=val(k,512);
  if(input.ad_user_data!==undefined)attribution.ad_user_data=input.ad_user_data==='GRANTED'?'GRANTED':'DENIED';
  if(attribution.fbclid && /^\d{13}$/.test(input.fbclid_at||''))attribution.fbclid_at=Number(input.fbclid_at);
  return {lead:{...lead,attribution},invalid};
}
export async function register(db,input){
  if(!safeFields(input))return {status:400,error:'Confira os dados do formulário.'};
  const {lead,invalid}=validateLead(input);
  if(Object.keys(invalid).length)return {status:422,error:'Confira os campos indicados.',fields:invalid};
  const key=String(input.pedido||'');
  if(!/^[a-f0-9]{8}-[a-f0-9-]{27}$/i.test(key))return {status:400,error:'Reabra o formulário e tente novamente.'};
  const id=randomUUID();
  if(!db){
    try {
      return await registerCrm(key,lead);
    }catch{return {status:503,error:'Não foi possível registrar seu pedido. Tente novamente ou fale conosco pelo WhatsApp.'};}
  }
  if(lead.attribution.ad_user_data!=='GRANTED'){
    for(const k of [...clicks,'fbclid_at'])delete lead.attribution[k];
  }
  db.prepare('INSERT INTO solicitacoes VALUES (?,?,?,?) ON CONFLICT(pedido) DO NOTHING').run(id,key,new Date().toISOString(),JSON.stringify(lead));
  const row=db.prepare('SELECT protocolo FROM solicitacoes WHERE pedido=?').get(key);
  return {status:201,protocolo:row.protocolo};
}
