import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {channel,createPodcastCache,mergeEpisodes,parseEpisodes,podcastCatalog} from '../podcast.mjs';
import {podcastPage} from '../podcast-page.mjs';
import {home} from '../views.mjs';
const page=JSON.parse(readFileSync(new URL('../data/pages.json',import.meta.url))).find(p=>p.path==='/podcast/');
const catalog=podcastCatalog(page);
const seed=catalog.filter(e=>e.number<=23);
const feed=(...entries)=>'<feed><yt:channelId>'+channel.slice(2)+'</yt:channelId>'+entries.join('')+'</feed>';
const entry=(title,id='aaaaaaaaaaa',path='watch?v=',owner=channel)=>'<entry><yt:channelId>'+owner+'</yt:channelId><yt:videoId>'+id+'</yt:videoId><title>'+title+'</title><link href="https://www.youtube.com/'+path+id+'"/></entry>';
const sample=feed(entry('EP 24 | Música &amp; negócios'),entry('EP 25 | Corte','bbbbbbbbbbb','shorts/'),entry('Retrospectiva'),entry('EP 30 | Outro','ccccccccccc','watch?v=','outro'));
test('Acervo original completo, numeração do YouTube e créditos dos convidados',()=>{
 assert.deepEqual(seed.map(x=>x.number),Array.from({length:23},(_,i)=>23-i));
 assert.deepEqual(seed.slice(0,3).map(x=>x.id),['W71k8Ihz9gY','b6h3XCYqtVA','DioyLLR2TBk']);
 assert.equal(catalog.length,new Set(catalog.map(x=>x.id)).size);
 assert.match(mergeEpisodes(seed,[{...seed[0],title:seed[0].title.split(' | ').slice(0,2).join(' | ')}])[0].title,/Tiago/);
});
test('Apenas episódios numerados do canal, sem Shorts ou repetições',()=>{
 const items=parseEpisodes(sample);
 assert.equal(items.length,1);assert.equal(items[0].title,'EP24 | Música & negócios');
 const all=mergeEpisodes(seed,items.concat(items));
 assert.equal(all.length,24);
 assert.equal(all.at(-1).number,1);
 for(const doc of [home(all),podcastPage(page,all)]){
   assert.match(doc,/EP24/);assert.match(doc,/Música &amp; negócios/);
   assert.equal(doc.split('data-ap-video="aaaaaaaaaaa"').length,2);
   assert.match(doc,/i.ytimg.com\/vi\/aaaaaaaaaaa\/hqdefault.jpg/);
 }
 assert.equal(podcastPage(page,all).match(/data-ap-video=/g).length,24);
});
test('Não troca de canal nem aceita numeração ambígua ou XML inválido',()=>{
 assert.throws(()=>parseEpisodes('<feed>'));
 assert.throws(()=>parseEpisodes('<feed><yt:channelId>outra</yt:channelId></feed>'));
 assert.throws(()=>mergeEpisodes(seed,parseEpisodes(feed(entry('EP23 | Conflito')))));
 assert.throws(()=>mergeEpisodes(seed,parseEpisodes(feed(entry('EP24 | Repetido',seed[0].id)))));
});
test('Um único acesso concorrente, acervo mantido se o YouTube falhar e nova tentativa',async()=>{
 let now=0,count=0;
 const read=createPodcastCache(seed,async()=>{count++;if(count===2)return new Response('',{status:503});return new Response(sample)},()=>now);
 const [a,b]=await Promise.all([read(),read()]);
 assert.equal(a,b);assert.equal(a.length,24); assert.equal(count,1);
 await read();assert.equal(count,1);
 now+=16*60_000;assert.equal((await read()).length,24);assert.equal(count,2);
 now+=121000;assert.equal((await read()).length,24);assert.equal(count,3);
});
test('O arquivo agendado atualiza a página mesmo com o YouTube indisponível',async()=>{
 const read=createPodcastCache(seed,async()=>new Response('',{status:503}),Date.now,async()=>parseEpisodes(sample));
 assert.equal((await read())[0].number,24);
 assert.equal(read.source(),'arquivo');
});
