(() => {
  const menu = document.getElementById('ap-mobile-links');
  const trigger = document.querySelector('.ap-menu-button');
  if (menu && trigger) {
    const closeMenu = (restoreFocus = false) => {
      const wasOpen = !menu.hidden;
      menu.hidden = true;
      trigger.setAttribute('aria-expanded','false');
      trigger.setAttribute('aria-label','Abrir menu');
      if (restoreFocus && wasOpen) trigger.focus();
    };
    trigger.addEventListener('click', () => {
      if (!menu.hidden) return closeMenu();
      menu.hidden = false;
      trigger.setAttribute('aria-expanded','true');
      trigger.setAttribute('aria-label','Fechar menu');
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeMenu(true);
    });
    document.addEventListener('click', e => {
      if (!menu.contains(e.target) && !trigger.contains(e.target)) closeMenu();
    });
    window.matchMedia('(min-width:851px)').addEventListener('change', e => {
      if (e.matches) closeMenu();
    });
  }

  const goals = Array.from(document.querySelectorAll('[data-ap-goal]'));
  const panels = Array.from(document.querySelectorAll('[data-ap-panel]'));
  if (goals.length && goals.length === panels.length) {
    goals[0].parentElement.setAttribute('role','tablist');
    const activate = (index) => {
      goals.forEach((tab,i) => {
        const selected=i===index;
        tab.classList.toggle('is-active',selected);
        tab.setAttribute('aria-selected',String(selected));
        tab.tabIndex=selected?0:-1;
        panels[i].hidden=!selected;
      });
    };
    goals.forEach((tab,index) => {
      tab.setAttribute('role','tab');
      tab.setAttribute('aria-controls',panels[index].id);
      panels[index].setAttribute('role','tabpanel');
      tab.addEventListener('click', e => {
        if(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        activate(index);
      });
      tab.addEventListener('keydown', e => {
        const next = {ArrowDown:index+1,ArrowRight:index+1,ArrowUp:index-1,ArrowLeft:index-1,Home:0,End:goals.length-1,' ':index}[e.key];
        if(next===undefined) return;
        e.preventDefault();
        const selected=(next+goals.length)%goals.length;
        activate(selected);
        goals[selected].focus();
      });
    });
    activate(0);
  }

  const dialog=document.getElementById('ap-gallery');
  if (!dialog || !dialog.showModal) return;
  const stage=dialog.querySelector('.ap-gallery-stage');
  const photo=dialog.querySelector('[data-ap-photo]');
  const heading=dialog.querySelector('#ap-gallery-title');
  const navigation=dialog.querySelector('.ap-gallery-nav');
  const caption=dialog.querySelector('[data-ap-caption]');
  const external=dialog.querySelector('.ap-video-direct');
  const thumbs=Array.from(document.querySelectorAll('[data-ap-gallery]'));
  let index=0;
  let opener=null;
  const changePhoto = step => {
    index=(index+step+thumbs.length)%thumbs.length;
    const thumb=thumbs[index];
    photo.src=thumb.href;
    photo.alt=thumb.querySelector('img').alt;
    caption.textContent=photo.alt+' · '+(index+1)+' de '+thumbs.length;
  };
  function openFrom(link) {
    opener=link;
    dialog.showModal();
    dialog.querySelector('[data-ap-close]').focus();
  }
  thumbs.forEach((thumb,i) => thumb.addEventListener('click', e => {
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
    e.preventDefault();
    heading.textContent='Nos eventos';
    index=i;
    photo.hidden=false;
    navigation.hidden=false;
    external.hidden=true;
    changePhoto(0);
    openFrom(thumb);
  }));
  document.querySelectorAll('[data-ap-video]').forEach(link => link.addEventListener('click', e => {
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
    e.preventDefault();
    photo.hidden=true;
    navigation.hidden=true;
    external.href=link.href;
    external.hidden=false;
    heading.textContent=link.dataset.apTitle;
    const frame=document.createElement('iframe');
    frame.title=link.dataset.apTitle;
    frame.allow='autoplay; fullscreen; encrypted-media; picture-in-picture';
    frame.allowFullscreen=true;
    frame.referrerPolicy='strict-origin-when-cross-origin';
    frame.src='https://www.youtube-nocookie.com/embed/'+link.dataset.apVideo+'?autoplay=1&rel=0';
    stage.append(frame);
    openFrom(link);
  }));
  dialog.querySelector('[data-ap-next]').addEventListener('click',()=>changePhoto(1));
  dialog.querySelector('[data-ap-prev]').addEventListener('click',()=>changePhoto(-1));
  dialog.querySelector('[data-ap-close]').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('keydown',e=>{
    if(navigation.hidden || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    changePhoto(e.key==='ArrowRight'?1:-1);
  });
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog) return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close();
  });
  dialog.addEventListener('close',()=>{
    stage.querySelector('iframe')?.remove();
    opener?.focus();
  });
})();

document.querySelectorAll('.screen-rail').forEach(rail=>{
  const track=rail.querySelector('.screen-track');
  const [prev,next]=rail.querySelectorAll('[data-step]');
  const sync=()=>{
    prev.disabled=track.scrollLeft<2;
    next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-2;
  };
  for(const button of [prev,next]){
    button.addEventListener('click',()=>{
      const step=track.children[1].offsetLeft-track.children[0].offsetLeft;
      const count=Math.max(1,Math.floor((track.clientWidth+16)/step));
      track.scrollBy({left:Number(button.dataset.step)*step*count,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    });
  }
  track.addEventListener('scroll',sync,{passive:true});
  new ResizeObserver(sync).observe(track);
  sync();
});
(() => {
  const stage = document.querySelector('.ap-hero-media');
  if (!stage) return;
  const button = document.querySelector('.ap-slides-toggle');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const photos = ['vivencia', 'ritmo', 'palco', 'encontro'];
  const frames = [stage.querySelector('picture')];
  let current = 0;
  let paused = motion.matches;
  let inView = true;
  let timer;

  function prepare(index) {
    if (frames[index]) return frames[index];
    const picture = document.createElement('picture');
    const mobile = document.createElement('source');
    mobile.media = '(max-width:640px)';
    mobile.srcset = '/media/capa-' + photos[index] + '-mobile.webp';
    const img = document.createElement('img');
    img.className = 'ap-hero-image';
    img.alt = '';
    img.decoding = 'async';
    picture.className = 'slide-in';
    picture.append(mobile, img);
    stage.append(picture);
    img.src = '/media/capa-' + photos[index] + '.webp';
    frames[index] = picture;
    return picture;
  }

  function schedule() {
    clearTimeout(timer);
    button.hidden = false;
    button.textContent = paused ? '▶' : 'Ⅱ';
    button.setAttribute('aria-label', paused ? 'Continuar sequência de fotos' : 'Pausar sequência de fotos');
    if (paused || document.hidden || !inView) return;
    const index = (current + 1) % photos.length;
    const next = prepare(index);
    const img = next.querySelector('img');
    timer = setTimeout(async () => {
      try { await img.decode(); } catch { schedule(); return; }
      if (paused || document.hidden || !inView || (current + 1) % photos.length !== index) return;
      const last = frames[current];
      last.style.zIndex = '1';
      next.style.zIndex = '2';
      next.classList.add('ready');
      current = index;
      setTimeout(() => {
        last.classList.add('slide-in');
        last.classList.remove('ready');
        last.style.zIndex = '0';
      }, 350);
      schedule();
    }, 2000);
  }
  button.addEventListener('click', () => { paused = !paused; schedule(); });
  motion.addEventListener('change', () => { paused = motion.matches; schedule(); });
  document.addEventListener('visibilitychange', schedule);
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; schedule(); }).observe(stage);
  schedule();
})();
