import photos from './data/fotografias.json' with {type:'json'};
import {esc} from './catalog.mjs';

export const photosFor = path => photos[path] || {};

export function photoTag(photo,priority=false){
  const {src,alt,width,height}=photo;
  return '<img src="'+esc(src)+'" alt="'+esc(alt)+'" width="'+width+'" height="'+height+'" '+
    (priority?'fetchpriority="high"':'loading="lazy"')+' decoding="async">';
}

// Keep a single source of truth for the article, its listing, and social previews.
export function applyPhotos(page) {
  const selected=photosFor(page.path);
  if(selected.cover){
    page.image=selected.cover.src;
    page.imageAlt=selected.cover.alt;
  }
  for (const [index,section] of (page.sections||[]).entries()){
    const photo=selected['section'+index];
    if(photo){section.image=photo.src;section.imageAlt=photo.alt;}
  }
}
