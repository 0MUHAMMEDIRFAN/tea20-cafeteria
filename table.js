const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const desktop = matchMedia('(min-width:741px) and (min-height:650px)');
const light = navigator.connection?.saveData || navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 2;
const brew = document.querySelector('.brew');
const glass = brew?.querySelector('.glass');
const canvas = glass?.querySelector('canvas');
const hero = brew?.querySelector('.hero');
const scenes = document.querySelectorAll('.brew,.serving,.feature-card,.storefront,.menu-directory .menu-intro');
const visible = new Set();
const clamp = x => Math.max(0,Math.min(x,1));
const ease = x => x*x*(3-2*x);
let frame, pour, loading;

function updateBrew(box) {
  const pinned = brew.classList.contains('pinned');
  const p = pinned ? clamp(-box.top/(box.height-hero.offsetHeight))
    : clamp(((desktop.matches?164:93)-box.top-glass.parentElement.offsetTop)/155);
  const approach = ease(p);
  glass.style.transform = `perspective(1200px) translateY(${approach*-3}%) translateZ(${approach*(pinned?174:95)}px) rotateY(${-9*approach}deg) rotateZ(${-3*approach}deg)`;
  brew.style.setProperty('--caption',approach*(pinned?7:1.8)+'svh');
  brew.style.setProperty('--pour',p*100+'%');
  if (!light && !loading && !pour && box.top<60 && p<1) {
    loading = import('./pour.js').then(({prepare})=>{
      if (motion.matches && visible.has(brew)) pour = prepare(canvas);
      else loading = null;
      schedule();
    }).catch(()=>{ /* Keep the still life when the optional effect is unavailable. */ });
  }
  if (pour) pour.draw(p);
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
      el.style.rotate = 'x '+lift*12+'deg';
      el.style.translate = '0 '+lift*25+'px';
    } else {
      const img = el.querySelector('img');
      img.style.transform = el.matches('.storefront')
        ? `scale(${1.02+.15*phase}) translateY(${2-4*phase}%)`
        : `perspective(500px) rotateY(${12*(lift-turn)}deg)`;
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
    hero.querySelector('.hero-copy').offsetHeight < innerHeight-90);
  if (!motion.matches) {
    cancelAnimationFrame(frame);
    frame=0;
    release();
    for (const el of scenes) {
      el.removeAttribute('style');
      el.querySelectorAll('.glass,img,.platter').forEach(item=>item.style.removeProperty('transform'));
    }
  }
  schedule();
}
if (scenes.length && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries=>{
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    schedule();
  },{rootMargin:'90px'});
  scenes.forEach(el=>observer.observe(el));
  motion.addEventListener('change',layout);
  window.addEventListener('resize',layout);
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('pagehide',release);
  window.addEventListener('pageshow',layout);
  canvas?.addEventListener('webglcontextrestored',()=>{release();schedule()});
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
