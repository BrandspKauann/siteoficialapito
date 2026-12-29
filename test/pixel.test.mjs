import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const load=name=>readFileSync(new URL('../public/'+name,import.meta.url),'utf8');
const measurement=load('medicao.js'),quotes=load('orcamento.js');
const target='123456789012345',eventId='a'.repeat(32);
const receipt={eventId,protocolo:'b'.repeat(32)+'.'+'c'.repeat(32)};

// Run both public scripts without a network or a real contact.
function fixture({pixel=target,hostname='www.apitodemestre.com.br',pathname='/',before,blocked=false,existing=false}={}){
 const scripts=[],calls=[],events=[],navigations=[],storage=new Map();
 let decide,submit,reply,successful;
 const field={value:'local-form-id',innerHTML:'Enviar'};
 const elements={pedido:field,namedItem:()=>field};
 const form={id:'quote',elements,append(){},classList:{contains:()=>false},querySelector:()=>field,
  querySelectorAll:()=>[],addEventListener:(type,fn)=>{if(type==='submit')submit=fn}};
 const doc={
  currentScript:{dataset:{container:'GTM-EXAMPLE',pixel}},
  head:{append:script=>scripts.push(script)},body:{append(){}},
  createElement:()=>({dataset:{},setAttribute(){},addEventListener:(name,fn)=>{decide=fn}}),
  querySelector:()=>null,querySelectorAll:()=>[form],addEventListener(){},dispatchEvent(){},
 };
 const layer=[];
 layer.push=function(...items){
  for(const item of items)if(item.event==='generate_lead'){events.push(item);item.eventCallback()}
  return Array.prototype.push.apply(this,items);
 };
 const consent=value=>decide({target:{dataset:{value}}});
 const context={document:doc,window:{dataLayer:layer},Event,URL,URLSearchParams,setTimeout,clearTimeout,
  AbortSignal,localStorage:{getItem(){},setItem(){}},sessionStorage:{
   getItem:k=>storage.get(k),setItem:(k,v)=>{if(blocked)throw Error('storage');storage.set(k,v)}
  },location:{hostname,pathname,search:'',assign:url=>navigations.push(url),reload(){}},
  FormData:class{*[Symbol.iterator](){yield ['nome','Dado privado'];yield ['telefone','Telefone privado']}},
  fetch:async()=>{before?.(consent);return {ok:successful,json:async()=>reply}}
 };
 if(existing)context.window.fbq=()=>{throw Error('other pixel')};
 runInNewContext(measurement,context);
 runInNewContext(quotes,context);
 const send=async (value=receipt,ok=true)=>{
  reply=value;successful=ok;field.disabled=false;
  await submit({preventDefault(){}});
 };
 const sdk=()=>scripts.find(s=>s.src.includes('connect.facebook.net'));
 function ready(){
  context.window.fbq.callMethod=(...args)=>calls.push(args);
  sdk().onload();
 }
 return {consent,send,sdk,ready,events,calls,navigations};
}

test('uma confirmação por pedido, só para o Pixel escolhido e sem os dados do formulário',async()=>{
 for(const blocked of [false,true]){
  const f=fixture({blocked});
  assert.equal(f.sdk(),undefined);
  f.consent('GRANTED');
  f.ready();
  assert.deepEqual(f.calls,[['set','autoConfig',false,target],['init',target]]);
  await f.send({},false);
  await f.send({eventId});
  assert.equal(f.calls.length,2);
  await f.send();
  await f.send();
  assert.deepEqual(JSON.parse(JSON.stringify(f.calls.slice(2))),[['trackSingle',target,'Lead',{},{eventID:eventId}]]);
  assert.equal(f.events.length,1);
  assert.equal(f.events[0].event_id,eventId);
 }
});

test('sem consentimento, host incorreto, recibo, ID inválido ou instalação anterior',async()=>{
 for(const options of [{},{hostname:'b2b.apitodemestre.com.br'},{hostname:'show.apitodemestre.com.br'},
   {pathname:'/pedido-salvo/abc/'},{pixel:''},{pixel:'invalid'},{existing:true}]){
  const f=fixture(options);
  if(!options.hostname&&!options.pathname)f.consent(Object.keys(options).length?'GRANTED':'DENIED');
  await f.send();
  assert.equal(f.sdk(),undefined);
  assert.equal(f.calls.length,0);
  assert.equal(f.navigations.length,1);
 }
});

test('consentimento precisa estar ativo ao enviar e ao confirmar',async()=>{
 for(const allow of [true,false]){
  const f=fixture({before:choose=>choose(allow?'GRANTED':'DENIED')});
  if(!allow){f.consent('GRANTED');f.ready()}
  await f.send();
  assert.equal(f.events.length,0);
  assert.ok(!f.calls.some(c=>c[0]==='trackSingle'));
  assert.equal(f.navigations.length,1);
 }
});

test('o protocolo e o id local não são alternativas ao identificador da Meta',async()=>{
 const f=fixture();
 f.consent('GRANTED');f.ready();
 await f.send({protocolo:receipt.protocolo});
 await f.send({...receipt,eventId:receipt.protocolo});
 assert.equal(f.calls.length,2);
 assert.equal(f.navigations.length,2);
});

test('o bloqueio ou atraso da biblioteca não impede a confirmação nem dispara depois',async()=>{
 for(const late of [true,false]){
  const f=fixture();
  f.consent('GRANTED');
  if(!late)f.sdk().onerror();
  await f.send();
  if(late){f.ready();await Promise.resolve()}
  assert.ok(!f.calls.some(c=>c[0]==='trackSingle'));
  assert.equal(f.navigations.length,1);
  assert.equal(f.events.length,1);
 }
});
