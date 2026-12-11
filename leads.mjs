import pg from 'pg';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { services } from './catalog.mjs';
let pool;
function postgres(){
  if(!process.env.DATABASE_URL)throw new Error('DATABASE_URL ausente');
  return pool ??= new pg.Pool({connectionString:process.env.DATABASE_URL,max:2,connectionTimeoutMillis:5000});
}
export async function lookupHosted(id){
  return (await postgres().query('SELECT 1 FROM apito_site_solicitacoes WHERE protocolo=$1',[id])).rowCount>0;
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
  for(const k of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','gclid','landing','referrer']){const v=val(k,400);if(v)attribution[k]=v;}
  return {lead:{...lead,attribution},invalid};
}
export async function register(db,input){
  if(!input||typeof input!=='object'||input.website)return {status:400,error:'Confira os dados do formulário.'};
  const {lead,invalid}=validateLead(input);
  if(Object.keys(invalid).length)return {status:422,error:'Confira os campos indicados.',fields:invalid};
  const key=String(input.pedido||'');
  if(!/^[a-f0-9]{8}-[a-f0-9-]{27}$/i.test(key))return {status:400,error:'Reabra o formulário e tente novamente.'};
  const id=randomUUID();
  if(!db){
    try {
      const result=await postgres().query('INSERT INTO apito_site_solicitacoes (protocolo,pedido,dados) VALUES ($1,$2,$3) ON CONFLICT (pedido) DO UPDATE SET pedido=EXCLUDED.pedido RETURNING protocolo',[id,key,lead]);
      return {status:201,protocolo:result.rows[0].protocolo};
    }catch{return {status:503,error:'Não foi possível registrar seu pedido. Tente novamente ou fale conosco pelo WhatsApp.'};}
  }
  db.prepare('INSERT INTO solicitacoes VALUES (?,?,?,?) ON CONFLICT(pedido) DO NOTHING').run(id,key,new Date().toISOString(),JSON.stringify(lead));
  const row=db.prepare('SELECT protocolo FROM solicitacoes WHERE pedido=?').get(key);
  return {status:201,protocolo:row.protocolo};
}
