// The facade is mapped in the 640 x 614.5 coordinate space of the shop photo.
// Match the projecting fascia, canopy, counter and pavement to the same image.
export function makeStorefront(figure, motion, schedule) {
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
  const scale = shell.querySelector('.shop-scale');
  const model = shell.querySelector('.shop-model');
  const name = shell.querySelector('.shop-name');
  const badge = shell.querySelector('.shop-badge');
  const tray = shell.querySelector('.shop-tray');
  const shade = shell.querySelector('.shop-shade');
  function render(phase) {
    shell.hidden = !motion.matches || phase >= .63;
    if (shell.hidden) return;
    const step = (a,b)=>{
      const t = Math.min(1,Math.max(0,(phase-a)/(b-a)));
      return t*t*(3-2*t);
    };
    const sign = 1-step(.06,.345);
    const logo = 1-step(.13,.39);
    const open = step(.19,.43);
    const serve = step(.26,.4)*(1-step(.43,.54));
    const align = step(.4,.57);
    const depth = 1-align;
    const size = 1-.06*depth;
    // Map the wall's top left (70, 71.2) to its photo crop (15, 88).
    model.style.setProperty('--camera', `translate(${-55*align}px,${16.8*align}px)
      perspective(1650px) scale3d(${size},${size},${Math.max(.001,depth)})
      rotateX(${-11*depth}deg) rotateY(${(-34+16*open)*depth}deg)`);
    model.style.setProperty('--details',1-step(.46,.57));
    shell.style.opacity = 1-step(.57,.63);
    name.style.transform = `var(--camera) translate3d(${-154+46*sign}px,${-118-48*sign}px,${17+158*sign}px)
      rotateY(${-30*sign}deg) rotateZ(${-12*sign}deg) translate(-86px,-50px)`;
    badge.style.transform = `var(--camera) translate3d(${-21+84*logo}px,-122px,${18+150*logo}px)
      rotateY(${65*logo}deg) translate(-46px,-69px)`;
    model.style.setProperty('--canopy',open*68+'deg');
    shade.style.opacity = open*.5*depth;
    tray.style.opacity = Math.min(1,serve*4);
    tray.style.transform = `var(--camera) translate3d(${68*serve}px,${97+42*serve}px,${10+184*serve}px)
      rotateY(${8*serve}deg) scale(${.28+.72*serve}) translate(-85px,-80px)`;
  }
  shell.hidden = true;
  figure.append(shell);
  new ResizeObserver(([entry])=>{
    scale.style.transform = 'scale('+entry.contentRect.width/640+')';
    schedule();
  }).observe(figure);
  motion.addEventListener('change',()=>{shell.hidden=true; schedule()});
  schedule();
  return render;
}
