import {frame,crumbs} from './pages.mjs';
import {esc} from './catalog.mjs';
import {gallery,videoThumb} from './views.mjs';

export function podcastPage(page,episodes){
  const [intro,archive]=page.sections;
  const listen=intro.links.map(l=>'<a href="'+esc(l.path)+'">'+esc(l.label)+' ↗</a>').join('');
  const cards=episodes.map(({title,id,number},i)=>{
    const [,topic,...names]=title.split(' | ');
    return '<li><a class="pod-link" href="https://www.youtube.com/watch?v='+id+'" data-ap-video="'+id+'" data-ap-title="'+esc(title)+'">'+
      '<div class="pod-photo"><img src="'+videoThumb(id)+'" width="480" height="270" alt=""'+(i<3?'':' loading="lazy"')+'><span aria-hidden="true">▶</span></div>'+
      '<small>EP'+String(number).padStart(2,'0')+'</small><h3>'+esc(topic)+'</h3>'+(names.length?'<p>'+esc(names.join(' · '))+'</p>':'')+'</a></li>';
  }).join('');
  const [lead,...details]=intro.text.split(/\n+/).filter(t=>t&&!t.startsWith('Onde ouvir'));
  return frame('<div class="inner-wrap pod-wrap">'+crumbs(page.title,{path:'/palestras/',title:'Palestras'})+
    '<header class="split-title"><div><h1>'+esc(page.title)+'</h1><p>'+esc(lead)+'</p>'+
    '<nav aria-label="Onde ouvir">'+listen+'</nav></div>'+
    '<img src="/media/palestras.webp" width="1100" height="733" fetchpriority="high" alt="Anselmo Xavier conversa com um participante durante uma palestra"></header>'+
    '<div class="pod-description">'+details.map(t=>'<p>'+esc(t)+'</p>').join('')+'</div><section><h2>Episódios</h2>'+
    '<p>'+esc(archive.text.split('\n')[0])+'</p><ol class="pod-grid">'+cards+'</ol></section>'+
    '<a class="pod-story" href="/ep01-ana-rosa-o-inicio-de-um-sonho/">Conheça a história do primeiro episódio com Ana Rosa ↗</a>'+
    '</div>'+gallery());
}
