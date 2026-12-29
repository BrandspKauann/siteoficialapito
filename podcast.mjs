import {XMLParser,XMLValidator} from 'fast-xml-parser';
import videos from './data/videos.json' with {type:'json'};

export const channel='UCPBUYqq_1MAwijtSCmhO-WQ';
const feedUrl='https://www.youtube.com/feeds/videos.xml?channel_id='+channel;
const parser=new XMLParser({ignoreAttributes:false,parseTagValue:false,trimValues:true});
const videoId=/^[A-Za-z0-9_-]{11}$/;
const prefix=/^EP(?:IS[ÓO]DIO)?\.?\s*0*(\d{1,4})\s*(?:[|:–—-])\s*(.+)$/iu;

function episode(id,title){
  if(typeof id!=='string'||!videoId.test(id)||typeof title!=='string')return;
  const match=title.replace(/\s+/g,' ').trim().match(prefix);
  if(!match||!Number(match[1])||match[2].length>250)return;
  const number=Number(match[1]);
  return {id,number,title:'EP'+String(number).padStart(2,'0')+' | '+match[2]};
}

export function parseEpisodes(xml){
  if(!xml||xml.length>1500000||/<!DOCTYPE|<!ENTITY/i.test(xml)||XMLValidator.validate(xml)!==true)throw Error('Feed inválido');
  const {feed}=parser.parse(xml);
  if(![channel,channel.slice(2)].includes(feed?.['yt:channelId']))throw Error('Canal inesperado');
  const entries=[feed.entry??[]].flat();
  const items=[];
  for(const entry of entries){
    if(entry['yt:channelId']!==channel)continue;
    const item=episode(entry['yt:videoId'],entry.title);
    if(!item)continue;
    const url='https://www.youtube.com/watch?v='+item.id;
    if(![entry.link].flat().some(link=>link?.['@_href']===url))continue;
    items.push(item);
  }
  return items;
}

// Never infer episode numbers from upload order or discard older episodes outside the feed.
export function mergeEpisodes(stored,recent){
  const ids=new Map(),numbers=new Map();
  for(const raw of [...stored,...recent]){
    const item=episode(raw.id,raw.title);
    if(!item)continue;
    const old=ids.get(item.id);
    if(old&&old.number!==item.number)throw Error('Numeração alterada no episódio '+old.number);
    if(numbers.has(item.number)&&numbers.get(item.number)!==item.id)throw Error('Número de episódio repetido: '+item.number);
    // Keep editorial guest credits when the feed supplies only the topic.
    if(old?.title.startsWith(item.title+' | '))continue;
    ids.set(item.id,item);
    numbers.set(item.number,item.id);
  }
  return [...ids.values()].sort((a,b)=>b.number-a.number);
}

export async function readFeed(request=fetch){
  const res=await request(feedUrl,{redirect:'error',signal:AbortSignal.timeout(5000),
    headers:{'User-Agent':'ApitoPodcast/1.0 (+https://www.apitodemestre.com.br/podcast/)','Accept':'application/atom+xml'}});
  if(!res.ok)throw Error('YouTube HTTP '+res.status);
  return parseEpisodes(await res.text());
}

export function podcastCatalog(page){
  const seed=page.sections.find(s=>s.heading==='Episódios').links.map(({path,label})=>{
    const id=path.startsWith('/ep01-')?'XVa6CDC667w':new URL(path).searchParams.get('v');
    return {id,title:label};
  });
  return mergeEpisodes(seed,videos.podcast);
}

// The public archive keeps episodes available after they leave YouTube's short feed,
// even when the running deployment predates the last scheduled catalog update.
export async function readArchive(request=fetch){
  const res=await request('https://raw.githubusercontent.com/BrandspKauann/siteoficialapito/main/data/videos.json',
    {signal:AbortSignal.timeout(3000),redirect:'error'});
  if(!res.ok)throw Error('Acervo HTTP '+res.status);
  const {podcast}=await res.json();
  if(!Array.isArray(podcast)||!podcast.length)throw Error('Acervo inválido');
  return mergeEpisodes([],podcast);
}

export function createPodcastCache(initial,request=fetch,clock=Date.now,archive=null){
  let items=initial,refreshAt=0,pending;
  let source='local';
  async function getEpisodes(){
    if(clock()<refreshAt)return items;
    if(!pending){
      const sources=[readFeed(request)];
      if(archive)sources.push(archive());
      pending=Promise.allSettled(sources).then(([live,backup])=>{
        if(backup?.status==='fulfilled'){
          try {
            items=mergeEpisodes(items,backup.value.filter(row=>!items.some(item=>item.id===row.id)));
            source='arquivo';
          }catch(err){console.warn('Podcast: acervo remoto ignorado.',err.message);}
        }
        if(live.status==='rejected')throw live.reason;
        items=mergeEpisodes(items,live.value);
        source='youtube';
        refreshAt=clock()+15*60_000;
      }).catch(err=>{
        refreshAt=clock()+120_000;
        console.warn('Podcast: mantendo o catálogo anterior.',err.message);
      }).finally(()=>{pending=undefined});
    }
    // An unavailable feed must not hold up the home page.
    let timer;
    await Promise.race([pending,new Promise(resolve=>{timer=setTimeout(resolve,1200)})]);
    clearTimeout(timer);
    return items;
  }
  getEpisodes.source=()=>source;
  return getEpisodes;
}
