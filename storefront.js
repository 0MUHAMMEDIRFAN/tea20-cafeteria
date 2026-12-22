// The facade is mapped in the 640 x 614.5 coordinate space of the shop photo.
// Match the projecting fascia, canopy, counter and pavement to the same image.
export function makeStorefront(figure, motion, schedule) {
  const photo = figure.querySelector('img');
  const shell = document.createElement('div');
  shell.className = 'shop-window';
  shell.innerHTML = `
    <div class="shop-scale" aria-hidden="true">
      <div class="shop-model">
        <div class="shop-base"></div>
        <div class="shop-step"></div>
        <div class="shop-wall"></div>
        <div class="shop-side"></div>
        <div class="shop-roof"></div>
        <div class="shop-edge"></div>
        <div class="shop-post"></div>
        <div class="shop-sign"></div>
        <div class="shop-name"></div>
        <div class="shop-badge"></div>
        <div class="shop-shade"></div>
        <div class="shop-awning"></div>
        <div class="shop-valance"></div>
        <div class="shop-tray"><div></div><img alt="" loading="lazy" src="/assets/chai-540.webp"></div>
      </div>
    </div>`;
  const controls = document.createElement('figcaption');
  controls.className = 'shop-controls';
  controls.innerHTML = `
    <button type="button" aria-pressed="false">3D view</button>
    <button type="button" aria-pressed="true">Photo</button>
    <label>Rotate <input type="range" min="-44" max="0" value="-18" aria-label="Rotate the Tea 20 storefront"></label>`;
  const [modelButton,photoButton] = controls.querySelectorAll('button');
  const slider = controls.querySelector('input');
  const scale = shell.querySelector('.shop-scale');
  const model = shell.querySelector('.shop-model');
  const name = shell.querySelector('.shop-name');
  const badge = shell.querySelector('.shop-badge');
  const tray = shell.querySelector('.shop-tray');
  const shade = shell.querySelector('.shop-shade');
  let manual = false;
  let drag;
  let showModel = false;

  function select(active) {
    showModel = active;
    shell.hidden = !active;
    photo.hidden = active;
    controls.querySelector('label').hidden = !active;
    modelButton.setAttribute('aria-pressed',String(active));
    photoButton.setAttribute('aria-pressed',String(!active));
    if (active) {
      scale.style.transform = 'scale('+shell.clientWidth/640+')';
      render(.5);
      schedule();
    }
  }

  function orient(yaw, pitch) {
    // Apply the camera to each face. Some WebKit compositors flatten nested 3D layers.
    model.style.setProperty('--camera', `perspective(1650px) scale3d(.94,.94,.94) rotateX(${pitch}deg) rotateY(${yaw}deg)`);
    slider.value = Math.round(yaw);
  }
  function render(phase) {
    if (!showModel) return;
    const step = (a,b)=>{
      if (!motion.matches || manual) return 1;
      const t = Math.min(1,Math.max(0,(phase-a)/(b-a)));
      return t*t*(3-2*t);
    };
    const sign = 1-step(.06,.345);
    const logo = 1-step(.13,.39);
    const open = step(.19,.43);
    const serve = step(.34,.55)*(manual || !motion.matches ? 1 : 1-step(.69,.91));
    if (!manual) orient(motion.matches ? -34+24*step(.13,.63)-15*step(.65,.93) : -18,-13+4*open);
    name.style.transform = `var(--camera) translate3d(${-154+46*sign}px,${-118-48*sign}px,${17+158*sign}px)
      rotateY(${-30*sign}deg) rotateZ(${-12*sign}deg) translate(-86px,-50px)`;
    badge.style.transform = `var(--camera) translate3d(${-21+84*logo}px,-122px,${18+150*logo}px)
      rotateY(${65*logo}deg) translate(-46px,-69px)`;
    model.style.setProperty('--canopy',open*68+'deg');
    shade.style.opacity = open*.5;
    tray.style.opacity = Math.min(1,serve*4);
    tray.style.transform = `var(--camera) translate3d(${68*serve}px,${97+42*serve}px,${10+184*serve}px)
      rotateY(${8*serve}deg) scale(${.28+.72*serve}) translate(-85px,-80px)`;
  }
  modelButton.addEventListener('click',()=>{manual=false;select(true)});
  photoButton.addEventListener('click',()=>select(false));
  const rotate = ()=>{
    manual=true;
    orient(Number(slider.value),-9);
    render(.5);
  };
  slider.addEventListener('input',rotate);
  shell.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button!==0) return;
    drag = {x:e.clientX,yaw:Number(slider.value)};
    shell.setPointerCapture(e.pointerId);
  });
  shell.addEventListener('pointermove',e=>{
    if (!drag || !shell.hasPointerCapture(e.pointerId)) return;
    slider.value = drag.yaw+(e.clientX-drag.x)*90/shell.clientWidth;
    rotate();
  });
  shell.addEventListener('lostpointercapture',()=>{drag=null});
  figure.append(shell,controls);
  new ResizeObserver(()=>{
    if (showModel) scale.style.transform = 'scale('+shell.clientWidth/640+')';
  }).observe(figure);
  motion.addEventListener('change',()=>{manual=false;select(motion.matches)});
  select(motion.matches);
  return render;
}
