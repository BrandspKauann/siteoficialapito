import {photosFor,photoTag} from './fotografias.mjs';
import {esc} from './catalog.mjs';
import media from './media-fontes.json' with {type:'json'};
import treinamentos from './data/guia-treinamentos.json' with {type:'json'};
import shows from './data/guia-shows.json' with {type:'json'};
import eventos from './data/guia-eventos.json' with {type:'json'};

const teamBuilding = {
  heroImage: 'quem-vivencia-tamborim.webp',
  story: {image: 'treinamentos.webp'},
  formats: [],
  faq: [
    ['É preciso saber tocar?', 'Não. Cada pessoa recebe um instrumento e aprende a sua parte com um facilitador. Antes de tocar com a bateria inteira, cada grupo ensaia separadamente.'],
    ['Quanto tempo devo reservar na programação?', 'Reserve cerca de 120 minutos para o encontro completo, incluindo 60 minutos de atividade musical. O desafio de montar a bateria em 30 minutos faz parte desse tempo. A duração pode ser ajustada com a equipe da Apito.'],
    ['Quantas pessoas podem participar?', 'A dinâmica atende grupos de 5 a 1.100 pessoas em todo o Brasil. A equipe planeja a divisão dos instrumentos de acordo com o número de participantes e o espaço disponível.'],
    ['O que está incluído na proposta?', 'A proposta inclui os instrutores, um instrumento por participante e o transporte da equipe e dos equipamentos. O espaço, a sonorização, os recursos audiovisuais, a sala de apoio, o camarim e a alimentação da equipe ficam por conta do contratante, salvo acordo na proposta.'],
    ['Dá para personalizar a apresentação?', 'Sim. Podemos preparar um samba-enredo para o encontro. Uma bandeira com a marca da empresa, passistas e um casal de mestre-sala e porta-bandeira podem ser orçados à parte.']
  ],
  render: teamBuildingPage
};

export const serviceGuides = {
  '/dinamica-team-building-com-bateria-de-escola-de-samba/': teamBuilding,
  '/treinamentos/': treinamentos,
  '/shows/': shows,
  '/eventos/': eventos
};

export function guideImages(guide, selection) {
  return [selection.cover?.src || '/media/'+guide.heroImage,
    ...guide.formats.map((_,i)=>selection['format'+(i+1)].src),
    selection.story?.src || '/media/'+guide.story.image];
}

function photograph(file, priority = false) {
  const {width, height, alt} = media[file];
  return `<img src="/media/${esc(file)}" alt="${esc(alt)}" width="${width}" height="${height}" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
}

const paragraphs = lines => lines.map(text => '<p>' + esc(text) + '</p>').join('');
const arrow = '<span aria-hidden="true">↗</span>';

function teamBuildingPage(breadcrumb) {
  const selection=photosFor('/dinamica-team-building-com-bateria-de-escola-de-samba/');
  const proposal = `<a class="qs-button" href="/contato/">Pedir uma proposta ${arrow}</a>`;
  return `<div class="qs sg">
    <div class="qs-shell">${breadcrumb}
      <header class="qs-hero">
        <div class="qs-intro">
          <h1>Team building <em>com bateria</em></h1>
          <p>Sua equipe consegue montar uma bateria de escola de samba em 30 minutos?</p>
          <p>Com a ajuda dos músicos da Apito, cada participante aprende a tocar um instrumento e a ouvir os colegas. Até quem nunca tocou entra no samba.</p>
          <div class="qs-actions">${proposal}<a href="#dinamica">Como funciona ↓</a></div>
        </div>
        <figure class="sg-cover">${photoTag(selection.cover,true)}</figure>
      </header>
    </div>
    <nav class="sg-contents" aria-label="Nesta página"><div class="qs-shell">
      <a href="#dinamica">A dinâmica</a><a href="#algar">Experiência da Algar</a><a href="#perguntas">Dúvidas</a>
    </div></nav>
    <div class="qs-shell">
      <section class="qs-preparation" id="dinamica">
        <header><h2>Como a equipe vira bateria</h2></header>
        <ol>
          <li><h3>Aquecimento</h3><p>O mestre marca o ritmo e o grupo acompanha. Nos primeiros exercícios, todos aprendem a reconhecer os sinais de entrada e de pausa.</p></li>
          <li><h3>Ensaio por instrumento</h3><p>Cada grupo aprende uma parte do samba com um facilitador. O surdo marca o tempo enquanto as caixas e os tamborins desenham outros ritmos.</p></li>
          <li><h3>Apresentação</h3><p>Os grupos se juntam para tocar o samba-enredo. Para acertar a entrada e a virada, cada pessoa precisa ouvir os colegas e acompanhar o mestre.</p></li>
          <li><h3>Conversa final</h3><p>O que ajudou o grupo a voltar ao ritmo quando alguém se perdeu? A equipe relembra esses momentos e discute como melhorar a comunicação no trabalho.</p></li>
        </ol>
      </section>
    </div>
    <section class="sg-story" id="algar"><div class="qs-shell sg-story-inner">
      <figure>${photoTag(selection.story)}<figcaption>Vivência de percussão ao ar livre com a Apito de Mestre.</figcaption></figure>
      <div><h2>750 pessoas no mesmo ritmo</h2>
        <p>Em um encontro da Algar Telecom, 750 participantes tocaram juntos depois de 30 minutos de preparação.</p>
        <p>Em outra ocasião, na convenção de vendas da Algar, a equipe participou da palestra “Seja o Mestre da Sua Vida”, tocou com a bateria e conversou sobre liderança e escuta.</p>
        <div class="qs-actions"><a href="https://www.youtube.com/watch?v=Lb9Hkzdg9fg">Assistir à convenção ${arrow}</a><a href="https://www.youtube.com/shorts/Z3L-fH0HGis">Ver trecho da dinâmica ${arrow}</a></div>
      </div>
    </div></section>
    <div class="qs-shell">
      <section class="qs-faq" id="perguntas"><h2>Planeje a dinâmica</h2>
        <div>${teamBuilding.faq.map(([q,a])=>`<details name="duvidas-servico"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
      </section>
      <aside class="sg-cta"><div><h2>Vamos montar a bateria da sua empresa?</h2><p>Conte onde e quando será o encontro, quantas pessoas vão participar e o que você quer trabalhar com a equipe.</p></div>${proposal}</aside>
      <nav class="sg-more" aria-label="Mais sobre treinamentos"><h3>Mais sobre treinamentos</h3><ul>
        <li><a href="/treinamento-com-samba-para-equipes/">Treinamento com samba ${arrow}</a></li>
        <li><a href="/treinamento-de-lideranca-com-samba/">Liderança na prática ${arrow}</a></li>
        <li><a href="/palestra-motivacional-para-empresas/">Palestra motivacional ${arrow}</a></li>
      </ul></nav>
    </div>
  </div>`;
}

export function servicePage(guide, group, breadcrumb, map, selection) {
  const featured = new Set(guide.formats.map(format => format.path));
  const otherRoutes = group.routes.filter(([,path]) => map.has(path) && !featured.has(path));
  const {story, planning, cta} = guide;
  const proposal = `<a class="qs-button" href="/contato/">${esc(cta.label)} ${arrow}</a>`;

  return `<div class="qs sg">
    <div class="qs-shell">${breadcrumb}
      <header class="qs-hero">
        <div class="qs-intro"><h1>${esc(guide.headline[0])} <em>${esc(guide.headline[1])}</em></h1>
          ${paragraphs(guide.intro)}
          <div class="qs-actions">${proposal}<a class="qs-link" href="#formatos">Explore os formatos <span aria-hidden="true">↓</span></a></div>
        </div>
        <figure class="sg-cover">${selection.cover?photoTag(selection.cover,true):photograph(guide.heroImage,true)}<figcaption>${esc(selection.cover?.alt||guide.heroCaption)}</figcaption></figure>
      </header>
    </div>
    <nav class="sg-contents" aria-label="Nesta página"><div class="qs-shell">
      <a href="#formatos">Formatos</a><a href="#na-pratica">Na prática</a><a href="#planejamento">Planejamento</a><a href="#perguntas">Dúvidas</a>
    </div></nav>
    <section class="qs-shell qs-work" id="formatos"><h2>${esc(guide.formatsTitle)}</h2>
      <div class="qs-formats">${guide.formats.map((item,i) => `<a href="${esc(item.path)}">${photoTag(selection['format'+(i+1)])}<div><h3>${esc(item.title)} ${arrow}</h3><p>${esc(item.text)}</p></div></a>`).join('')}</div>
      ${otherRoutes.length ? `<nav class="sg-more" aria-label="Outras opções de ${esc(group.label)}"><h3>Outras opções de ${esc(group.label.toLocaleLowerCase('pt-BR'))}</h3><ul>${otherRoutes.map(([label,path]) => `<li><a href="${esc(path)}">${esc(label)} ${arrow}</a></li>`).join('')}</ul></nav>` : ''}
    </section>
    <section class="sg-story" id="na-pratica"><div class="qs-shell sg-story-inner">
      <figure>${selection.story?photoTag(selection.story):photograph(story.image)}<figcaption>${esc(selection.story?.alt||story.caption)}</figcaption></figure>
      <div><h2>${esc(story.title)}</h2>${paragraphs(story.paragraphs)}<a class="qs-link" href="${esc(story.link.path)}">${esc(story.link.label)} ${arrow}</a></div>
    </div></section>
    <div class="qs-shell"><section class="qs-preparation" id="planejamento"><header><h2>${esc(planning.title)}</h2></header>
      <ol>${planning.steps.map(step => `<li><h3>${esc(step.title)}</h3><p>${esc(step.text)}</p></li>`).join('')}</ol>
    </section>
    <section class="qs-faq" id="perguntas"><h2>Perguntas sobre ${esc(group.label.toLocaleLowerCase('pt-BR'))}.</h2>
      <div>${guide.faq.map(([question,answer]) => `<details name="duvidas-servico"><summary>${esc(question)}</summary><p>${esc(answer)}</p></details>`).join('')}</div>
    </section>
    <aside class="sg-cta"><div><h2>${esc(cta.title)}</h2><p>${esc(cta.text)}</p></div>${proposal}</aside></div>
  </div>`;
}
