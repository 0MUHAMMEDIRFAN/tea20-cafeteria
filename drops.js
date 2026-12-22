// A narrow strip along the page edge keeps the animation off menu text and links.
export function startDrops(){
  const strip=document.createElement('canvas');
  strip.className='chai-trail';
  strip.setAttribute('aria-hidden','true');
  document.body.append(strip);
  const c=strip.getContext('2d');
  const sections=[...document.querySelectorAll('main > .facts, main > section, footer')];
  let stops=[], frame, last=0;
  const start=performance.now();
  function measure(){
    const d=Math.min(2,devicePixelRatio);
    strip.width=strip.clientWidth*d;
    strip.height=strip.clientHeight*d;
    c.scale(d,d);
    const x=strip.clientWidth-Math.min(29,document.documentElement.clientWidth*.025);
    // The pool at the top of the facts strip feeds one fall per section.
    const first=sections[0].getBoundingClientRect().top+scrollY;
    stops=[{x,y:first,delay:0}];
    for(const section of sections){
      const y=section.getBoundingClientRect().bottom+scrollY;
      const previous=stops.at(-1);
      if(y<=previous.y) continue;
      previous.duration=Math.sqrt(2*(y-previous.y)/1350);
      stops.push({x,y,delay:previous.delay+previous.duration+.29});
    }
  }
  function bead(x,y,r,h){
    c.beginPath();
    c.ellipse(x,y,r,h,0,0,2*Math.PI);
    c.fillStyle='#a74b19';
    c.fill();
    c.beginPath();
    c.ellipse(x-r*.06,y-h*.13,r*.83,h*.8,0,0,2*Math.PI);
    c.fillStyle='#e89649';
    c.fill();
    c.beginPath();
    c.ellipse(x-r*.32,y-h*.42,r*.24,h*.29,0,0,2*Math.PI);
    c.fillStyle='#fff1bd';
    c.fill();
  }
  function tick(now){
    frame=requestAnimationFrame(tick);
    if(now-last<32) return;
    last=now;
    const elapsed=(now-start)/1000;
    const offset=scrollY;
    c.clearRect(0,0,strip.width,strip.height);
    for(let i=0;i<stops.length-1;i++){
      const a=stops[i], b=stops[i+1];
      const top=a.y-offset, bottom=b.y-offset;
      if(bottom<-30 || top>innerHeight+40) continue;
      // Keep the cadence linked from one ledge to the next, even after a fast scroll.
      const interval=1.6;
      const age=(elapsed+interval-a.delay%interval)%interval;
      const size=3.1+.75*Math.sin(i*4);
      // More than one bead can be in flight over a tall section.
      for(let t=age;t<.29+a.duration+.35;t+=interval){
        if(t<.29) bead(a.x,top+t*19,size*(.4+2*t),1.7+13*t);
        else if(t<.29+a.duration){
          const f=(t-.29)/a.duration;
          const y=top+5+(bottom-top-5)*f*f;
          bead(a.x,y,size,4+f*2.6);
          if(f>.25) bead(a.x-1,y-8-14*f,1.4,2.2);
        }else{
          const f=(t-.29-a.duration)/.35;
          bead(b.x,bottom,4+f*6,2.5-f*1.8);
          for(let j=-1;j<=1;j+=2){
            bead(b.x+j*10*f,bottom-(76+j*14)*f*(1-f),1.8-f,2-f);
          }
        }
      }
    }
  }
  const observer=new ResizeObserver(measure);
  sections.forEach(section=>observer.observe(section));
  observer.observe(document.body);
  window.addEventListener('resize',measure);
  measure();
  frame=requestAnimationFrame(tick);
  return ()=>{
    cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener('resize',measure);
    strip.remove();
  };
}
