import videoCatalog from './data/videos.json' with {type:'json'};
import {esc,services} from './catalog.mjs';

export function gallery(){return `<dialog class="ap-gallery" id="ap-gallery" aria-labelledby="ap-gallery-title">
       <div class="ap-gallery-head"><h2 id="ap-gallery-title">A experiência Apito de Mestre</h2><button type="button" data-ap-close aria-label="Fechar galeria">×</button></div>
       <div class="ap-gallery-stage"><img data-ap-photo alt="" width="1100" height="620"></div>
       <div class="ap-gallery-nav"><button type="button" data-ap-prev aria-label="Foto anterior">←</button><span data-ap-caption aria-live="polite"></span><button type="button" data-ap-next aria-label="Próxima foto">→</button></div>
       <a class="ap-video-direct" hidden target="_blank" rel="noopener noreferrer">Abrir vídeo no YouTube ${arrow}</a>
    </dialog>`;}
const localThumbs=new Set([...videoCatalog.videos,...videoCatalog.podcast].filter(v=>!v.remote).map(v=>v.id));
export function videoThumb(id){return localThumbs.has(id)?"/media/youtube/"+id+".jpg":"https://i.ytimg.com/vi/"+id+"/hqdefault.jpg";}
function videoRail(key, title, source, linkLabel,items=videoCatalog[key]){
  const cards=items.map(({id,title})=>`<a class="screen-card" href="https://www.youtube.com/watch?v=${id}" data-ap-video="${id}" data-ap-title="${esc(title)}"><div class="screen-thumb"><img loading="lazy" width="480" height="270" src="${videoThumb(id)}" alt=""><span aria-hidden="true">▶</span></div><h3>${esc(title)}</h3></a>`).join('');
  return `<section class="screen-rail" aria-labelledby="title-${key}"><header><h2 id="title-${key}">${title}</h2><div class="screen-actions"><a href="${source}" target="_blank" rel="noopener">${linkLabel} ↗</a><button type="button" data-step="-1" aria-label="Anterior: ${title}" aria-controls="rail-${key}">←</button><button type="button" data-step="1" aria-label="Próximo: ${title}" aria-controls="rail-${key}">→</button></div></header><div class="screen-track" id="rail-${key}" tabindex="0" aria-label="${title}">${cards}</div></section>`;
}
const palestra = '/palestra-motivacional-para-empresas/';
const arrow = '<span class="ap-arrow" aria-hidden="true">↗</span>';
const play = '<span class="ap-play" aria-hidden="true"><i></i></span>';
const primaryLinks = [
  ['Quem somos', '/quem-somos/'], ['Treinamentos', '/treinamentos/'], ['Shows', '/shows/'],
  ['Eventos', '/eventos/'], ['Blog', '/blog/'], ['Contato', '/contato/']
];

const experiences = [
  {label:'Treinamentos', title:'Team building com bateria', summary:'Na prática, cada participante assume um instrumento. Escuta, comunicação e colaboração ganham ritmo quando o grupo começa a tocar junto.', url:'/dinamica-team-building-com-bateria-de-escola-de-samba/', image:'experiencia.webp', alt:'Participantes de uma experiência musical da Apito de Mestre'},
  {label:'Palestras', title:'Liderança que se ouve na prática', summary:'Anselmo Xavier leva a experiência de conduzir uma bateria para o palco e convida a equipe a refletir sobre liderança e trabalho em conjunto.', url:palestra, image:'hero.webp', alt:'Encontro com a equipe da Apito de Mestre'},
  {label:'Shows', title:'Bateria de escola de samba', summary:'A força da percussão e do samba chega à sua festa. A formação artística acompanha o espaço, o público e o momento do evento.', url:'/bateria-escola-de-samba/', image:'shows.webp', alt:'Apresentação musical da Apito de Mestre'},
  {label:'Eventos corporativos', title:'Música para encontros de empresa', summary:'Da convenção de vendas à confraternização, a Apito combina vivências musicais, atrações e estrutura para o seu encontro.', url:'/eventos/', image:'eventos.webp', alt:'Evento da Apito de Mestre'}
];

function brand() {
  return '<a class="ap-brand" href="/" aria-label="Apito de Mestre — início"><img src="/media/logo.webp" alt="" width="72" height="72"><span>APITO DE MESTRE</span></a>';
}

export function header(overlay=false) {
  const links=primaryLinks.map(([label,url])=>`<a href="${url}">${label}</a>`).join('');
  return `<a class="ap-skip" href="#conteudo">Pular para o conteúdo</a>
  <header class="ap-header${overlay?' ap-overlay':''}">
    <div class="ap-wrap ap-navbar">${brand()}
      <nav class="ap-desktop-nav" aria-label="Navegação principal">${links}</nav>
      <a href="/contato/" class="ap-outline ap-talk"><span class="ap-talk-full">Fale com a gente</span><span class="ap-talk-short">Fale conosco</span> ${arrow}</a>
      <button class="ap-menu-button" type="button" aria-expanded="false" aria-controls="ap-mobile-links" aria-label="Abrir menu"><span></span><span></span></button>
    </div>
    <nav id="ap-mobile-links" class="ap-mobile-nav" aria-label="Navegação móvel" hidden>${links}</nav>
  </header>`;
}

const waIcon='<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M20.8 11.8a8.9 8.9 0 0 1-13 7.9L3 21l1.3-4.7A8.9 8.9 0 1 1 20.8 11.8Z"/><path d="M8.1 7.4c-.6.5-.8 1.2-.6 2 .6 2.5 3.3 5.4 6.2 6.2.9.2 1.7 0 2.3-.8l.5-1-2.5-1.2-.9 1c-1.4-.6-2.6-1.7-3.2-3.1l.9-.9L9.6 7Z" fill="currentColor" stroke="none"/></svg>';
function whatsappWidget(){
 return `<aside class="wa-widget" aria-label="Atendimento pelo WhatsApp"><section id="wa-panel" aria-labelledby="wa-title" hidden>
 <div class="wa-heading"><div class="wa-team"><img src="/media/logo.webp" alt="" width="32" height="32"> Apito de Mestre</div><button type="button" class="wa-close" aria-label="Fechar atendimento">×</button><h2 id="wa-title">Vamos falar do<br>seu evento?</h2></div>
 <form class="wa-form" action="/api/orcamentos" method="post"><label>Seu nome<input name="nome" autocomplete="name" minlength="2" maxlength="100" placeholder="Como podemos chamar você?" required></label>
 <label>Serviço<select name="servico" required><option value="">Escolha uma experiência</option>${services.map(x=>'<option>'+esc(x)+'</option>').join('')}</select></label>
 <div class="wa-fields"><label>Participantes<input type="number" name="pessoas" min="1" max="999999" placeholder="Ex.: 80"></label><label>WhatsApp com DDD<input type="tel" name="telefone" autocomplete="tel" maxlength="25" placeholder="(11) 99999-9999" required></label></div>
 <label class="wa-agree"><input type="checkbox" name="ciente" value="sim" required><span>Autorizo o contato sobre meu evento e li a <a href="/politica-de-privacidade/" target="_blank" rel="noopener">política de privacidade</a>.</span></label>
 <input type="hidden" name="pedido"><div class="wa-status" role="status"></div><button class="wa-submit" type="submit">${waIcon} Continuar no WhatsApp ↗</button></form></section>
 <a class="wa-launch" href="https://wa.me/5511978426658" role="button" aria-controls="wa-panel" aria-expanded="false">${waIcon}<span>WhatsApp</span></a></aside>`;
}
export function footer() {
  return `${whatsappWidget()}<footer class="ap-footer"><div class="ap-wrap">
    <div class="ap-footer-main"><div>${brand()}<p>Treinamentos, palestras e shows com a energia do samba.</p></div>
    <div><h2>Apito de Mestre</h2><a href="/quem-somos/">Quem somos</a><a href="/blog/">Blog</a><a href="/mapa-do-site/">Mapa do site</a></div>
    <div><h2>Experiências</h2><a href="/treinamentos/">Treinamentos</a><a href="${palestra}">Palestras</a><a href="/mentoria-com-anselmo-xavier/">Mentoria com Anselmo Xavier</a><a href="/shows/">Shows</a><a href="/eventos/">Eventos</a></div>
    <div><h2>Contato</h2><a href="mailto:contato@apitodemestre.com.br">contato@apitodemestre.com.br</a><a href="https://wa.me/5511978426658">WhatsApp (11) 97842-6658</a><a href="https://www.google.com/maps/search/?api=1&amp;query=Av.+Eng.+Caetano+%C3%81lvares,+7610,+Imirim,+S%C3%A3o+Paulo,+SP">Av. Eng. Caetano Álvares, 7610<br>Imirim, São Paulo – SP · CEP 02413-200</a><a href="/contato/">Solicitar orçamento</a></div></div>
    <div class="ap-footer-bottom"><span>© ${new Date().getFullYear()} Apito de Mestre</span><div><a href="https://www.instagram.com/apitodemestre/" rel="external">Instagram ${arrow}</a><a href="https://www.youtube.com/ApitodeMestre" rel="external">YouTube ${arrow}</a><a href="https://www.linkedin.com/company/apito-de-mestre-entretenimento/" rel="external">LinkedIn ${arrow}</a></div></div>
  </div></footer>`;
}

const partners = [
  ['Sebrae','sebrae'],['Ambev','ambev'],['Bosch','bosch'],['Samsung','samsung'],['Bradesco','bradesco']
];
function experienceCard(x,i) {
  return `<article id="ap-panel-${i}" class="ap-objective-panel"${i?' hidden':''} data-ap-panel="${i}" aria-labelledby="ap-goal-${i}">
   <img loading="lazy" width="960" height="560" src="/media/${x.image}" alt="${x.alt}">
   <div class="ap-panel-caption"><div><h3>${x.title}</h3><p>${x.summary}</p></div><a href="${x.url}" aria-label="Conhecer a experiência: ${x.title}">${arrow}</a></div></article>`;
}

const answers = [
  ['Como funciona um team building com bateria?', 'A equipe experimenta os instrumentos e aprende a tocar em conjunto com orientação da Apito. A vivência trabalha escuta, coordenação e liderança, com o formato definido a partir do objetivo do encontro.'],
  ['Qual a diferença entre treinamento e show?', 'No treinamento, os participantes fazem parte da atividade musical e trabalham um objetivo de equipe. No show, a formação artística se apresenta para o público. É possível conversar com a Apito sobre combinar as duas experiências.'],
  ['O que preciso informar para pedir um orçamento?', 'Conte o tipo de evento, a data ou período, a cidade e o número aproximado de participantes. Inclua o que você espera alcançar para que a equipe possa indicar a formação e o formato adequados.']
];
export const homeFaq=answers;
const formats = [
  ['Dinâmica com samba e liderança','Uma bateria em formação põe à prova a escuta do grupo. Cada pessoa descobre como a sua entrada muda o som de todos.','treinamentos.webp','/atividade-dinamica-bateria-escola-de-samba/'],
  ['Palestra motivacional e atividade vivencial','Da conversa com Anselmo à prática com o time.','palestras.webp','/atividade-vivencial/'],
  ['Team building musical','Integração ao som dos instrumentos de uma escola de samba.','batucada.webp','/dinamicas-de-grupo-o-poder-da-bateria-de-escola-de-samba-no-team-building/'],
  ['Treinamento de líderes','Uma vivência para quem orienta e dá o compasso à equipe.','experiencia.webp','/treinamento-corporativo-com-escola-de-samba/'],
  ['Workshop Ritmo da Equipe','Percussão e colaboração para aproximar pessoas.','convencao.webp','/motive-sua-gestao-com-a-nossa-ferramenta-samba/'],
  ['Música para festas e eventos','Bandas, shows e samba para compor a programação da festa.','shows.webp','/shows-de-samba-bandas-e-musicas-para-eventos/']
];
const journal = [
  ['Liderança','O que um exercício de escuta na bateria ensina à equipe','/lideranca-na-bateria-exercicios-de-escuta-para-equipes/'],
  ['Produção','Como montar uma convenção de vendas em resort','/convencao-de-vendas-em-resort-roteiro-de-producao/'],
  ['Música ao vivo','Roda de samba ou bateria: qual combina com o evento?','/roda-de-samba-ou-bateria-como-escolher-para-o-evento/']
];
function formatLink([title,description,image,url],i) {
  return `<a href="${url}" class="ap-format${i === 0 ? ' ap-format-feature' : ''}"><img src="/media/${image}" alt="" loading="lazy" width="660" height="490"><div class="ap-format-copy"><h3>${title}</h3><p>${description}</p></div>${arrow}</a>`;
}
function formatAndJournal() {
  return `<section class="ap-wrap ap-formats" aria-labelledby="ap-formats-title"><h2 id="ap-formats-title">Nossos treinamentos<br>e <em>shows.</em></h2>
      <div class="ap-formats-grid">${formats.map(formatLink).join('')}</div>
    </section>
    <section class="ap-journal" aria-labelledby="ap-journal-title"><div class="ap-wrap ap-journal-grid"><div class="ap-journal-intro">
      <h2 id="ap-journal-title">No blog <br>da <em>Apito.</em></h2><p>Guias de produção, liderança e música ao vivo para planejar seu próximo encontro.</p>
      <a class="ap-journal-all" href="/blog/">Ver todos os artigos ${arrow}</a></div>
      <div class="ap-journal-list">${journal.map(([kind,title,url])=>`<a href="${url}"><div><small>${kind}</small><h3>${title}</h3></div>${arrow}</a>`).join('')}</div></div></section>`;
}
const photos = [
  ['treinamentos.webp','A equipe em uma vivência musical'],
  ['convencao.webp','Encontro de convenção'],
  ['batucada.webp','A percussão da Apito'],
  ['equipe.webp','Artistas da Apito de Mestre']
];
export function home(episodes=videoCatalog.podcast) {
  return `${header(true)}<main id="conteudo" class="ap-home">
    <section class="ap-hero" aria-labelledby="ap-hero-title">
      <div class="ap-hero-media" aria-hidden="true"><picture><source media="(max-width:640px)" srcset="/media/capa-vivencia-mobile.webp"><img class="ap-hero-image" src="/media/capa-vivencia.webp" alt="" width="1280" height="853" fetchpriority="high"></picture></div>
      <button class="ap-slides-toggle" type="button" hidden aria-label="Pausar sequência de fotos">Ⅱ</button>
      <div class="ap-wrap ap-hero-layout">
        <div class="ap-hero-copy">
          <p class="ap-kicker">Música. Conexão. Transformação.</p>
          <h1 id="ap-hero-title">Experiências<br>que movem<br><em>pessoas.</em></h1>
          <p class="ap-hero-description">Treinamentos, palestras e shows para<br class="ap-desktop-break"> colocar sua equipe no mesmo ritmo.</p>
          <div class="ap-hero-actions"><a class="ap-primary" href="/contato/">Planeje seu evento ${arrow}</a>
          <a class="ap-experience-link" href="https://www.youtube.com/watch?v=JxcAdESNdJM" data-ap-video="JxcAdESNdJM" data-ap-title="Team building com bateria — Algar">${play} Veja a experiência</a></div>
        </div>
        <a class="ap-peek" href="https://www.youtube.com/watch?v=Lb9Hkzdg9fg" data-ap-video="Lb9Hkzdg9fg" data-ap-title="Convenção de vendas da Algar"><img src="/media/equipe.webp" alt="" width="360" height="170"><span>${play} A energia de estar junto</span></a>
      </div>
    </section>
    <section class="ap-partners" aria-label="Empresas que aparecem no portfólio da Apito"><div class="ap-partner-list">
      ${partners.map(([name,file])=>`<img loading="lazy" src="/media/cliente-${file}.webp" alt="${name}" width="140" height="52">`).join('')}
    </div></section>
    <section class="ap-objectives ap-wrap" id="experiencias" aria-labelledby="ap-experiencias-heading">
      <div class="ap-objectives-copy"><h2 id="ap-experiencias-heading">Uma experiência<br>para cada <em>objetivo.</em></h2>
      <p>Soluções corporativas com música, conteúdo e vivência prática para engajar, desenvolver e integrar equipes.</p>
      <div class="ap-goals" aria-label="Escolher experiência">${experiences.map((x,i)=>`<a href="${x.url}" id="ap-goal-${i}" data-ap-goal="${i}" class="${i?'':'is-active'}">${x.label}<span aria-hidden="true">↗</span></a>`).join('')}</div></div>
      <div class="ap-objective-media">${experiences.map(experienceCard).join('')}</div>
    </section>
    <section class="ap-about"><div class="ap-wrap ap-about-grid"><figure><img loading="lazy" src="/media/anselmo.webp" alt="Anselmo Xavier, da Apito de Mestre" width="800" height="500"></figure>
      <div><h2>Quem conduz<br>essa <em>batida.</em></h2><p>À frente da Apito de Mestre, Anselmo Xavier leva a experiência das escolas de samba para empresas, palcos e encontros de equipe.</p><a class="ap-text-link" href="/quem-somos/">Conheça a Apito ${arrow}</a></div>
    </div></section>
    ${formatAndJournal()}
    <section class="ap-wrap ap-samba" id="samba" aria-labelledby="titulo-samba">
      <div><strong>O SAMBA NA APITO</strong>
        <h2 id="titulo-samba">Do primeiro toque<br>ao <em>coro da roda.</em></h2>
        <p>O surdo marca o tempo, o cavaquinho puxa a harmonia e, quando chega o refrão, a roda inteira canta. Numa festa, o samba pode começar perto das mesas e ganhar a pista com a entrada da bateria e das passistas.</p>
        <p>Nas vivências para empresas, os instrumentos vão para as mãos da equipe. Um grupo aprende a marcação, outro responde com os chocalhos. Ao sinal do mestre, todos juntam as partes e ouvem o samba que acabaram de construir.</p>
        <a class="ap-text-link" href="/shows-de-samba-bandas-e-musicas-para-eventos/">Conheça os shows de samba ${arrow}</a>
      </div>
      <figure><img loading="lazy" src="/media/samba-ritmo.jpg" alt="Anselmo conduz o ritmo junto aos participantes da roda de samba da KOSTAL">
        <img loading="lazy" src="/media/samba-chocalho.jpg" alt="Participante da vivência de samba tocando chocalho">
        <img loading="lazy" src="/media/samba-tambor.jpg" alt="Participante com tambor da Apito de Mestre na dinâmica da KOSTAL">
      </figure>
    </section>
    <section class="ap-wrap ap-moments"><h2>Nos <em>eventos.</em></h2><div>${photos.map(([src,caption],i)=>`<a href="/media/${src}" data-ap-gallery="${i}" aria-label="Ampliar foto: ${caption}"><img loading="lazy" src="/media/${src}" alt="${caption}" width="520" height="390"><span aria-hidden="true">↗</span></a>`).join('')}</div></section>
    <section class="ap-wrap ap-faq"><h2>Perguntas<br><em>frequentes.</em></h2><div>${answers.map(([q,a])=>`<details><summary>${q}<span aria-hidden="true">+</span></summary><p>${a}</p></details>`).join('')}</div></section>
    <section class="ap-cta"><div class="ap-wrap"><h2>Vamos planejar<br>seu <em>evento?</em></h2><a href="/contato/" class="ap-primary">Fale com a gente ${arrow}</a></div></section>
    <div class="ap-screens" id="videos-e-podcast"><div class="ap-wrap">
      ${videoRail('videos','Apito no YouTube','https://www.youtube.com/@ApitodeMestre/videos','Ver canal')}
      ${videoRail('podcast','Podcast Apito de Mestre','/podcast/','Ver episódios',episodes.slice(0,8))}
    </div></div>
    ${gallery()}
  </main>${footer()}`;
}
