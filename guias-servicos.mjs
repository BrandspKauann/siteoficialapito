import {esc} from './catalog.mjs';
import media from './media-fontes.json' with {type:'json'};
import treinamentos from './data/guia-treinamentos.json' with {type:'json'};
import shows from './data/guia-shows.json' with {type:'json'};
import eventos from './data/guia-eventos.json' with {type:'json'};

export const serviceGuides = {
  '/treinamentos/': treinamentos,
  '/shows/': shows,
  '/eventos/': eventos
};

export function guideImages(guide) {
  return [...new Set([guide.heroImage, ...guide.formats.map(format => format.image), guide.story.image])]
    .map(file => '/media/' + file);
}

function photograph(file, priority = false) {
  const {width, height, alt} = media[file];
  return `<img src="/media/${esc(file)}" alt="${esc(alt)}" width="${width}" height="${height}" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
}

const paragraphs = lines => lines.map(text => '<p>' + esc(text) + '</p>').join('');
const arrow = '<span aria-hidden="true">↗</span>';

export function servicePage(guide, group, breadcrumb, map) {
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
        <figure class="sg-cover">${photograph(guide.heroImage, true)}<figcaption>${esc(guide.heroCaption)}</figcaption></figure>
      </header>
    </div>
    <nav class="sg-contents" aria-label="Nesta página"><div class="qs-shell">
      <a href="#formatos">Formatos</a><a href="#na-pratica">Na prática</a><a href="#planejamento">Planejamento</a><a href="#perguntas">Dúvidas</a>
    </div></nav>
    <section class="qs-shell qs-work" id="formatos"><h2>${esc(guide.formatsTitle)}</h2>
      <div class="qs-formats">${guide.formats.map(item => `<a href="${esc(item.path)}">${photograph(item.image)}<div><h3>${esc(item.title)} ${arrow}</h3><p>${esc(item.text)}</p></div></a>`).join('')}</div>
      ${otherRoutes.length ? `<nav class="sg-more" aria-label="Outras opções de ${esc(group.label)}"><h3>Outras opções de ${esc(group.label.toLocaleLowerCase('pt-BR'))}</h3><ul>${otherRoutes.map(([label,path]) => `<li><a href="${esc(path)}">${esc(label)} ${arrow}</a></li>`).join('')}</ul></nav>` : ''}
    </section>
    <section class="sg-story" id="na-pratica"><div class="qs-shell sg-story-inner">
      <figure>${photograph(story.image)}<figcaption>${esc(story.caption)}</figcaption></figure>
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
