import {readFile,writeFile,rename} from 'node:fs/promises';
import {readFeed,mergeEpisodes,podcastCatalog} from '../podcast.mjs';
import {setTimeout as wait} from 'node:timers/promises';
const file=new URL('../data/videos.json',import.meta.url);
const pages=JSON.parse(await readFile(new URL('../data/pages.json',import.meta.url),'utf8'));
const catalog=JSON.parse(await readFile(file,'utf8'));
const seed=podcastCatalog(pages.find(p=>p.path==='/podcast/'));
let recent;
for(let i=0;i<3;i++){
  try { recent=await readFeed();break; }
  catch(err){
    console.warn(err.message);
    if(i===2){
      const response=await fetch('https://www.apitodemestre.com.br/podcast/catalogo.json',{redirect:'error',signal:AbortSignal.timeout(10000)});
      if(!response.ok)throw err;
      const data=await response.json();
      if(data.source!=='youtube'||!Array.isArray(data.episodes)||!data.episodes.length)throw err;
      recent=mergeEpisodes([],data.episodes);
      console.log('Leitura do YouTube confirmada pelo site oficial.');
      break;
    }
    await wait(2000*(i+1));
  }
}
const episodes=mergeEpisodes(seed,recent);
const known=new Set(catalog.podcast.filter(x=>!x.remote).map(x=>x.id));
const archive=episodes.map(({id,title})=>({id,title,...(known.has(id)?{}:{remote:true})}));
console.log(recent.length+' episódios no feed. Acervo com '+archive.length+' episódios.');
if(JSON.stringify(catalog.podcast)!==JSON.stringify(archive)){
  const tmp=new URL('./videos.tmp',file);
  await writeFile(tmp,JSON.stringify({...catalog,podcast:archive},null,2)+'\n');
  await rename(tmp,file);
  console.log('Acervo atualizado.');
}
