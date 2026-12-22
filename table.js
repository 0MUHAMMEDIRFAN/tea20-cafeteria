const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const desktop = matchMedia('(min-width:741px) and (min-height:650px)');
const portrait = matchMedia('(max-width:740px) and (min-height:560px)');
const light = navigator.connection?.saveData || navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 2;
const brew = document.querySelector('.brew');
const glass = brew?.querySelector('.glass');
const canvas = glass?.querySelector('canvas');
const hero = brew?.querySelector('.hero');
const copy = hero?.querySelector('.hero-copy');
const chai = glass?.parentElement;
const stamp = document.querySelector('.glass-mark');
const scenes = document.querySelectorAll('.brew,.serving,.feature-card,.storefront,.menu-directory .menu-intro');
const visible = new Set();
const clamp = x => Math.max(0,Math.min(x,1));
const ease = x => x*x*(3-2*x);
let frame, pour, loading;
let shop;

const storefront = document.querySelector('.storefront');
if (storefront && !light && 'ResizeObserver' in window && 'IntersectionObserver' in window &&
    CSS.supports('transform-style','preserve-3d')) {
  const image = storefront.querySelector('img');
  const preload = new IntersectionObserver(async ([entry])=>{
    if (!entry.isIntersecting) return;
    preload.disconnect();
    try {
      image.loading = 'eager';
      const [{makeStorefront}] = await Promise.all([import('./storefront.js'),image.decode()]);
      shop = makeStorefront(storefront,motion,schedule);
    } catch { /* The original photograph remains the fallback. */ }
  },{rootMargin:'850px'});
  preload.observe(storefront);
}

// Keep the original menu photo and its alt text as a fallback.
const dishes = {
  'arabic.webp': ['rolls', 'fries'],
  'coconut.webp': ['tender'],
  'falooda.webp': ['avocado']
};
const cards = new Map();
function prepareCards() {
  document.querySelectorAll('.feature-card').forEach((card,index)=>{
    const photo = card.querySelector('img');
    const slot = document.createElement('div');
    slot.className = 'card-slot';
    photo.before(slot);
    slot.append(photo);
    const layers = (dishes[photo.src.split('/').pop()] || []).map(name=>{
      const img = new Image();
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.className = 'card-layer '+name;
      img.src = '/assets/'+name+'.webp';
      slot.append(img);
      return img;
    });
    cards.set(card,{photo,layers,direction:index%2?1:-1});
  });
}

function dockDish(card,box){
  const {photo,layers,direction} = cards.get(card);
  const travel = clamp((innerHeight-box.top)/(innerHeight*.46));
  const remaining = 1-ease(travel);
  photo.style.transform = `translateY(${-18*remaining}%) rotateX(${remaining*35}deg) scale(${1-.15*remaining})`;
  const ready = layers.length && layers.every(img=>img.naturalWidth);
  photo.style.opacity = ready ? 0 : 1;
  layers.forEach((img,i)=>{
    const side = i ? -direction : direction;
    img.style.opacity = ready ? 1 : 0;
    img.style.transform = `translate3d(${side*remaining*44}%,${-25*remaining}%,${remaining*132}px)
      rotateY(${side*remaining*42}deg) rotateZ(${side*remaining*25}deg)`;
  });
}

let highWater=0;
const spill = document.querySelector('.spill');
function updateBrew(box) {
  if (light) return;
  const pinned = brew.classList.contains('pinned');
  const phone = brew.classList.contains('phone-pour');
  // Anchor progress to the copy that scrolls away. The sticky glass itself
  // doesn't move during the pour. Use the same svh track as CSS on Safari.
  const copyEnd = copy.getBoundingClientRect().bottom;
  const track = phone ? box.bottom - copyEnd - chai.offsetHeight - parseFloat(getComputedStyle(chai).top)
    - parseFloat(getComputedStyle(hero).paddingBottom) - parseFloat(getComputedStyle(chai).marginBottom) : 0;
  const p = phone ? clamp(-copyEnd / Math.max(1,track))
    : pinned ? clamp(-box.top/(box.height-hero.offsetHeight))
    : clamp((135-chai.getBoundingClientRect().top)/210);
  highWater=Math.max(highWater,p);
  const pouring = ease(clamp(p/.16))*(1-ease(clamp((p-.88)/.12)));
  const scale = 1-pouring*(phone ? .13 : .33);
  glass.style.transform = 'translateY('+(pouring*(phone ? 12 : 21))+'%) scale('+scale+')';
  brew.style.setProperty('--caption',pouring*(phone ? 5 : 0)+'svh');
  brew.style.setProperty('--pour',p*100+'%');
  brew.style.setProperty('--label',1-ease(clamp((highWater-.63)/.14)));
  if (stamp && pour) {
    const settle = ease(clamp((highWater-.53)/.45));
    stamp.style.opacity = settle;
    stamp.style.transform = `translateY(${-85*(1-settle)}%) rotateX(${60*(1-settle)}deg) scale(${1.5-.5*settle})`;
  }
  if (!loading && !pour && !light) {
    loading = import('./pour.js').then(({prepare})=>prepare(canvas,spill)).then(effect=>{
      if (motion.matches) pour = effect;
      else effect.dispose();
      if(pour && highWater===1 && !visible.has(brew)) pour.draw(1,1);
      schedule();
    }).catch(()=>{ /* Keep the still life when the optional effect is unavailable. */ });
  }
  if (pour) pour.draw(p,highWater);
}

function paint() {
  frame = 0;
  // Read all bounds before changing any transforms.
  const boxes = Array.from(visible,el=>[el,el.getBoundingClientRect()]);
  for (const [el,box] of boxes) {
    if (el===brew) {
      updateBrew(box);
      continue;
    }
    const phase = (innerHeight-box.top)/(innerHeight+box.height);
    const lift = 1-ease(clamp(phase*2.3));
    const turn = ease(clamp((phase-.55)*2.3));
    if (el.matches('.serving')) {
      const cold = el.matches('.cold');
      const angle = (lift-turn)*(light?6:18);
      const food = el.querySelector('.main-dish');
      const side = el.querySelector('.side');
      food.style.transform = `translate3d(${-18*lift}%,${-12*lift}%,${35-130*lift}px) rotateY(${angle}deg) rotateZ(${-angle*.56}deg)`;
      side.style.transform = `translate3d(${21*lift}%,${(cold?12:-27)*lift}%,${-25-105*lift}px) rotateY(${-angle}deg) rotateZ(${angle*.65}deg)`;
      if (!cold) el.querySelector('.platter').style.transform = `rotateX(${56+angle*.48}deg) rotateZ(${angle}deg)`;
    } else if (el.matches('.feature-card')) {
      if (cards.has(el)) dockDish(el,box);
    } else if (el===storefront) {
      shop?.(phase);
    } else {
      const img = el.querySelector('img');
      img.style.transform = `perspective(500px) rotateY(${12*(lift-turn)}deg)`;
    }
  }
}
function schedule(){
  if (motion.matches && visible.size && !frame) frame=requestAnimationFrame(paint);
}
function release(){
  pour?.dispose();
  pour = loading = null;
}
function layout() {
  brew?.classList.toggle('pinned',motion.matches && desktop.matches && !light &&
    copy.offsetHeight < innerHeight-90);
  brew?.classList.toggle('phone-pour',motion.matches && portrait.matches && !light);
  if (!motion.matches) {
    cancelAnimationFrame(frame);
    frame=0;
    release();
    for (const el of scenes) {
      el.removeAttribute('style');
      el.querySelectorAll('.glass,.glass-mark,img,.platter').forEach(item=>item.removeAttribute('style'));
    }
  }
  schedule();
}
if (scenes.length && 'IntersectionObserver' in window) {
  if (!light && document.querySelector('.feature-grid')) {
    prepareCards();
    cards.forEach(({layers})=>layers.forEach(img=>img.addEventListener('load',schedule,{once:true})));
  }
  const observer = new IntersectionObserver(entries=>{
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else {
        visible.delete(entry.target);
        if(entry.target===brew && entry.boundingClientRect.bottom<0 && motion.matches){
          highWater=1;
          pour?.draw(1,1);
        }
      }
    }
    schedule();
  },{rootMargin:'90px'});
  scenes.forEach(el=>observer.observe(el));
  motion.addEventListener('change',layout);
  window.addEventListener('resize',layout);
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('pagehide',release);
  window.addEventListener('pageshow',layout);
  document.fonts.ready.then(layout);
  layout();
}

if (matchMedia('(hover:hover) and (pointer:fine)').matches && !light) {
  document.querySelectorAll('.feature-card').forEach(card=>{
    card.addEventListener('pointermove',event=>{
      if (!motion.matches) return;
      const box=card.getBoundingClientRect();
      const yaw = (event.clientX-box.left)/box.width-.5;
      const pitch = (event.clientY-box.top)/box.height-.5;
      card.style.transform = `perspective(900px) rotateY(${yaw*8}deg) rotateX(${-pitch*6}deg)`;
    });
    card.addEventListener('pointerleave',()=>card.style.removeProperty('transform'));
  });
}
