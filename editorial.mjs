import {esc} from './catalog.mjs';

const blogPath = '/blog/';
const dateFormat = new Intl.DateTimeFormat('pt-BR', {day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'});

function dateTag(value) {
  if (!value || Number.isNaN(Date.parse(value))) return '';
  return '<time datetime="' + esc(value) + '">' + esc(dateFormat.format(new Date(value)).replaceAll(' de ', ' ')) + '</time>';
}

function readingTime(post) {
  const words = (post.sections || []).reduce((sum, section) => {
    const text = [section.heading, ...(Array.isArray(section.text) ? section.text : [section.text])].filter(Boolean).join(' ');
    return sum + (text.match(/\S+/g)?.length || 0);
  }, 0);
  return words ? Math.max(1, Math.ceil(words / 220)) + ' min de leitura' : '';
}

function meta(...fields) {
  return fields.filter(Boolean).join('<span class="ed-dot" aria-hidden="true">·</span>');
}

function imageFor(post, media) {
  const image = media(post.image);
  if (image) return {src: image, alt: post.imageAlt || ''};
  const section = post.sections?.find(s => media(s.image));
  if (section) return {src: media(section.image), alt: section.imageAlt || ''};
  return {src: '/media/batucada.webp', alt: ''};
}

function storyCover(post, media, priority = false) {
  const cover = imageFor(post, media);
  return '<img class="ed-cover" src="' + esc(cover.src) + '" alt="' + esc(cover.alt) + '" width="1000" height="650" ' +
    (priority ? 'fetchpriority="high"' : 'loading="lazy"') + ' decoding="async">';
}

function storyCard(post, media, showCover=true) {
  const picture=showCover ? '<div class="ed-card-image">' + storyCover(post, media) + '</div>' : '';
  return '<article class="ed-card"><a href="' + esc(post.path) + '">' + picture +
    '<div class="ed-card-meta">' + meta(dateTag(post.published || post.updated), readingTime(post)) +
    '</div><h3>' + esc(post.title) + '</h3></a></article>';
}

function leadStory(post, media) {
  return '<article class="ed-lead"><a href="' + esc(post.path) + '">' +
    '<div class="ed-lead-cover">' + storyCover(post, media, true) + '</div>' +
    '<div class="ed-lead-text"><p class="ed-label"><span></span>Em destaque</p><h2>' + esc(post.title) +
    '</h2>' + (post.description ? '<p class="ed-lead-summary">' + esc(post.description) + '</p>' : '') +
    '<span class="ed-lead-link">Ler artigo <span aria-hidden="true">↗</span></span></div></a></article>';
}

function searchForm(query) {
  return '<form class="ed-search" action="/blog/" role="search" aria-label="Pesquisar no blog">' +
    '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/></svg>' +
    '<input type="search" name="q" aria-label="Buscar artigos" placeholder="Buscar artigos" value="' + esc(query) +
    '" maxlength="100"><button type="submit" aria-label="Pesquisar artigos">→</button></form>';
}

export function blogLayout(page, {rows, query, n, total, media, nav}) {
  const hasFeatured = !query && n === 1 && rows.length > 0;
  const cards = hasFeatured ? rows.slice(1) : rows;
  const services = hasFeatured && page.services?.length
    ? '<nav class="ed-tags" aria-label="Serviços relacionados ao blog"><strong>Explore os serviços</strong>' +
      page.services.map(p=>'<a href="'+esc(p.path)+'">'+esc(p.title)+'</a>').join('')+'</nav>'
    : '';
  const title = query ? 'Resultados da busca' : n > 1 ? 'Artigos · página ' + n : 'Últimos artigos';
  return '<div class="ed-shell ed-blog"><header class="ed-blog-mast"><div><h1>Blog da <em>Apito.</em></h1>' +
    '<p>' + esc(page.description) + '</p></div>' + searchForm(query) + '</header>' +
    (hasFeatured ? leadStory(rows[0], media) : '') +
    '<section class="ed-stories"><div class="ed-stories-title"><h2>' + esc(title) + '</h2><span>' +
    (query ? esc(total + ' ' + (total === 1 ? 'artigo para ' : 'artigos para ')) + '<strong>“' + esc(query) + '”</strong>' : esc(total + ' artigos')) +
    '</span></div>' + (cards.length ? '<div class="ed-grid">' + cards.map(p => storyCard(p, media)).join('') + '</div>' :
      '<p class="ed-empty">Nenhum artigo encontrado. <a href="/blog/">Ver todos os artigos</a></p>') + nav + '</section>'+services+'</div>';
}

function anchorsFor(sections, title) {
  const used = new Set();
  return sections.map(s => {
    if (!s.heading || s.heading === title) return '';
    const clean = String(s.heading).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g, '').slice(0,85);
    const base = 'topico-' + (clean || 'artigo');
    let id = base;
    for (let suffix = 2; used.has(id); suffix++) id = base + '-' + suffix;
    used.add(id);
    return id;
  });
}

export function articleLayout(post, {media, related, breadcrumb, section, cta, authorUrl}) {
  const sections = post.sections || [];
  const ids = anchorsFor(sections, post.title);
  const uniqueHeadings = ids.filter(Boolean).length;
  const toc = uniqueHeadings >= 3 ? '<nav class="ed-toc" aria-label="Sumário do artigo"><h2>Neste artigo</h2><ol>' +
    sections.map((s, i) => ids[i] ? '<li><a href="#' + esc(ids[i]) + '">' + esc(s.heading) + '</a></li>' : '').join('') + '</ol></nav>' : '';
  const image = imageFor(post, media);
  const author = post.author ? (authorUrl ? '<a href="' + esc(authorUrl) + '">' + esc(post.author) + '</a>' : esc(post.author)) : '';
  const date = post.published ? dateTag(post.published) : post.updated ? 'Atualizado em ' + dateTag(post.updated) : '';
  const intro = post.description && post.description !== post.title &&
    !sections.some(s => String(s.text || '').trim() === post.description.trim()) ? esc(post.description) : '';
  const body = sections.map((s, i) => section(s.image && media(s.image) === image.src ? {...s, image: ''} : s, ids[i])).join('');
  const topics = (post.topics || []).filter(t => t.path && t.title).slice(0,12);
  const stories = [...new Map(related.map(p => [p.path,p])).values()].slice(0,3);
  return '<div class="ed-shell ed-article">' + breadcrumb +
    '<header class="ed-article-top"><div class="ed-article-intro"><a href="' + blogPath + '" class="ed-label"><span></span>Blog da Apito</a><h1>' + esc(post.title) +
    '</h1>' + (intro ? '<p class="ed-intro">' + intro + '</p>' : '') + '<div class="ed-byline">' +
    meta(author, date, readingTime(post)) + '</div></div><div class="ed-article-photo">' + storyCover(post, media, true) + '</div></header>' +
    '<div class="ed-reading-layout' + (toc ? '' : ' ed-no-toc') + '">' + toc + '<article class="ed-prose" aria-label="Texto do artigo">' + body +
    (topics.length ? '<nav class="ed-tags" aria-label="Temas do artigo">' + topics.map(t => '<a href="' + esc(t.path) + '">' + esc(t.title) + '</a>').join('') + '</nav>' : '') +
    '</article></div>' + (stories.length ? '<section class="ed-related"><h2>Continue explorando</h2><div class="ed-grid">' + stories.map(p => storyCard(p, media, false)).join('') + '</div></section>' : '') +
    '<a class="ed-back" href="/blog/">← Voltar ao blog</a>' + cta + '</div>';
}
