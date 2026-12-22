import {startDrops} from './drops.js';

// Coordinates are in the empty glass image's 710 x 780 space.
// The canvas extends above and right so the spout and liquid share one origin.
const step = (a,b,p)=>{
  const t = Math.min(1,Math.max(0,(p-a)/(b-a)));
  return t*t*(3-2*t);
};

export async function prepare(canvas,spill) {
  const kettle = new Image();
  kettle.src = '/assets/kettle.webp';
  const glass = new Image();
  glass.src = '/assets/glass.webp';
  await Promise.all([kettle.decode(),glass.decode()]);
  const ctx = canvas.getContext('2d');
  canvas.width = 1420;
  canvas.height = 1560;
  ctx.translate(0,780);
  const cx = 355;
  function ellipse(x,y,w,h,color){
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x,y,w,h,0,0,Math.PI*2);
    ctx.fill();
  }
  function gradient(x,w,colors){
    const g = ctx.createLinearGradient(x,0,x+w,0);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }

  function tea(y,flow,p){
    const r = 114+(598-y)*.139;
    const h = 24+r*.027;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx-r,y);
    ctx.lineTo(cx-114,598);
    ctx.ellipse(cx,598,114,29,0,Math.PI,0,true);
    ctx.lineTo(cx+r,y);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = gradient(cx-r,r*2,['#622607','#b85d24','#d98240','#b55b21','#934013','#682607']);
    ctx.fillRect(130,y,450,640-y);
    for (const t of [-.91,-.69,-.39,.07,.45,.76,.94]){
      ctx.save();
      ctx.translate(cx+114*t,598);
      ctx.rotate(.139*t);
      ctx.fillStyle = gradient(-14,32,['#34150200','#37160466','#ffefc25c','#fff6e024','#ffffff00']);
      ctx.fillRect(-14,-525,32,570);
      ctx.restore();
    }
    ctx.globalAlpha = .18;
    ctx.drawImage(glass,0,0);
    ctx.restore();
    ellipse(cx,y,r,h,gradient(cx-r,r*2,['#ad551d','#f0ad65','#df8f48','#9f4816']));
    ellipse(cx,y-2,r-5,h-3,'#ae531e');
    ellipse(cx,y,r-12,h-6,'#d98038');
    for(let i=0;i<190;i++){
      const a=i*2.4, dist=.79+.18*Math.sin(i*17);
      const x=cx+Math.cos(a)*r*dist, z=y+Math.sin(a)*h*dist;
      const size=1.8+1.4*Math.sin(i*13+p*30);
      ellipse(x,z,size,size*.75,'#ffe3a8ba');
      ellipse(x+.4,z+.5,size*.67,size*.5,'#9c4518ad');
    }
    if(flow){
      ctx.save();
      ctx.globalAlpha=flow;
      for(let i=0;i<3;i++){
        const wave=(p*12+i/3)%1;
        ctx.beginPath();
        ctx.ellipse(cx,y,14+wave*77,3+wave*12,0,0,Math.PI*2);
        ctx.strokeStyle='rgba(255,222,156,'+(1-wave)+')';
        ctx.lineWidth=2;
        ctx.stroke();
      }
      ellipse(cx,y,24,7,'#8e390e');
      ctx.restore();
    }
  }

  const runoff = makeRunoff(spill,canvas.parentElement);
  let last,lastLevel,stopDrops;
  function draw(p,level){
    runoff(level);
    if(level>=.98 && !stopDrops) stopDrops=startDrops();
    if(last===p && lastLevel===level) return;
    lastLevel=level;
    last=p;
    ctx.clearRect(0,-780,1420,1560);
    canvas.parentElement.classList.toggle('brewing',level>0);
    if (!level) return;
    ctx.drawImage(glass,0,0);
    const enter=step(0,.17,p)*(1-step(.9,1,p));
    const tilt=step(.09,.24,p)*(1-step(.82,.94,p));
    const flow=step(.185,.24,p)*(1-step(.82,.9,p));
    // The served glass starts one finger below the lip.
    const y=144-70*step(.23,.48,level);
    canvas.parentElement.style.setProperty('--surface',y/7.8+'%');
    tea(y,flow,p);
    if(!enter) return;
    const x=403+685*(1-enter);
    const top=-134-165*(1-enter)-32*tilt;
    ctx.save();
    ctx.translate(x,top);
    ctx.rotate(-.83*tilt);
    ctx.scale(.46,.46);
    ctx.drawImage(kettle,-27,-322);
    ctx.restore();
    if (!flow) return;
    const reach=step(.185,.23,p);
    const start=step(.855,.90,p);
    // The jet accelerates under gravity and narrows as it falls.
    for(const [width,offset,color] of [[14,0,'#83360e'],[11,0,'#d47b30'],[6,2,'#ed9a47'],[2,-3,'#ffdd98']]){
      ctx.beginPath();
      for(let i=0;i<=48;i++){
        const t=start+(reach-start)*i/48;
        const dx=(x-cx)*(1-t)**3;
        const px=cx+dx+offset+Math.sin(t*20-p*110)*1.5;
        const py=top+(y-top)*(.35*t+.65*t*t);
        ctx.lineWidth=width*flow*(1.5-.65*t);
        ctx.lineCap='round';
        ctx.lineTo(px,py);
        ctx.strokeStyle=color;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(px,py);
      }
    }
  }
  return {draw,dispose(){
    stopDrops?.();
    runoff(0);
    ctx.clearRect(0,-780,1420,1560);
    canvas.parentElement.classList.remove('brewing');
  }};
}

// The spill is anchored to the next section. Measure the transformed glass
// against that canvas so the stream stays attached as the sticky hero releases.
function makeRunoff(canvas,glass){
  const c=canvas.getContext('2d');
  const drip=canvas.parentElement.querySelector('.drip');
  let painted=false;
  function oval(x,y,w,h,color){
    c.fillStyle=color;
    c.beginPath();
    c.ellipse(x,y,w,h,0,0,Math.PI*2);
    c.fill();
  }
  function ribbon(points,width,progress,phase){
    const [x0,y0,x1,y1,x2,y2,x3,y3]=points;
    const sides=[[],[]];
    for(let i=0;i<=36;i++){
      const t=Math.min(1,progress)*i/36, u=1-t;
      const x=u*u*u*x0+3*u*u*t*x1+3*u*t*t*x2+t*t*t*x3;
      const y=u*u*u*y0+3*u*u*t*y1+3*u*t*t*y2+t*t*t*y3;
      const ripple=Math.sin(phase*73-t*24)*.07;
      const radius=width*(.34+.24*u*u+ripple+.19*step(.87,1,i/36));
      sides[0].push([x-radius,y]);
      sides[1].push([x+radius,y]);
    }
    function band(left,right,color){
      c.beginPath();
      for(let i=0;i<=36;i++) c.lineTo(sides[0][i][0]*(1-left)+sides[1][i][0]*left,sides[0][i][1]);
      for(let i=36;i>=0;i--) c.lineTo(sides[0][i][0]*(1-right)+sides[1][i][0]*right,sides[0][i][1]);
      c.fillStyle=color;
      c.fill();
    }
    band(0,1,'#954116e8');
    band(.06,.88,'#cf702e');
    band(.12,.59,'#e28b40');
    band(.16,.26,'#ffdc93');
    const [x,y]=sides[0][36];
    const radius=(sides[1][36][0]-x)/2;
    oval(x+radius,y,radius,radius*.69,'#c46b2c');
    oval(x+radius*.5,y,radius*.22,radius*.24,'#ffd88a');
    return {x:x+radius,y};
  }
  return p=>{
    if(p<=.47){
      if(painted) c.clearRect(0,0,canvas.width,canvas.height);
      drip.hidden=true;
      painted=false;
      return;
    }
    const rect=glass.getBoundingClientRect();
    const area=canvas.getBoundingClientRect();
    const key=[p,rect.left,rect.top-area.top,rect.width,area.width,area.height].join(',');
    if(painted===key) return;
    painted=key;
    const d=Math.min(2,devicePixelRatio,1920/area.width,2200/area.height);
    if(canvas.width!==Math.round(area.width*d) || canvas.height!==Math.round(area.height*d)){
      canvas.width=Math.round(area.width*d);
      canvas.height=Math.round(area.height*d);
    }
    c.clearRect(0,0,canvas.width,canvas.height);
    const scale=rect.width/710;
    const edge=(area.bottom-9-rect.top)/scale;
    drip.hidden=p<.98;
    c.save();
    c.setTransform(d*scale,0,0,d*scale,d*(rect.left-area.left),d*(rect.top-area.top));
    const surge=step(.47,.56,p)*(1-.59*step(.88,1,p));
    const fall=step(.47,.69,p);
    const pool=step(.66,.79,p);
    const hit=step(.88,.95,p);
    const drift=3*Math.sin(p*70);
    // Chai follows the taper and splits around a flute.
    ribbon([509,92,550+drift,121,472,450,473,644],38*surge,fall,p);
    if(p>.52) ribbon([481,97,501,143,449+drift,404,444,637],14*surge,step(.52,.75,p),p);
    if(pool){
      oval(510,646,135*pool,32*pool,'#8e3a12cc');
      oval(510,643,131*pool,29*pool,'#cf702e');
      oval(500,641,94*pool,18*pool,'#e8994e');
      oval(481,640,24*pool,5*pool,'#ffcf8b');
      for(let i=0;i<15 && p<.99;i++){
        const t=(p*10+i*.37)%1;
        oval(475+Math.cos(i*7)*89*t,640-166*t*(1-t),4*pool,5*pool,'#bc551d');
      }
    }
    if(p>.76){
      const out=step(.76,.88,p);
      // Break the last continuous stream into beads as the kettle leaves.
      const tail=1-step(.94,.985,p);
      const tip=ribbon([591,647,622,655,611+drift,edge-65,615,edge],30*surge,out*(.10+.90*tail),p);
      if(!drip.hidden){
        // Use the exact end of the curved spill, including the scaled glass and sticky offset.
        drip.style.left=rect.left-area.left+tip.x*scale+'px';
        drip.style.height=(edge-tip.y)*scale+'px';
      }
      if(hit){
        const spread=step(.88,.98,p);
        const w=Math.max(430,(area.right-rect.left)/scale-578)*spread;
        oval(615,edge,w,14*hit,'#9d4319');
        oval(615,edge-3,w*.97,11*hit,'#d57b35');
        oval(615,edge-6,w*.8,4*hit,'#f5ae63');
        for(let i=0;i<19 && p<.99;i++){
          const t=(i*.61+p*4)%1;
          const x=615+Math.cos(i*11)*180*t;
          const y=edge-5-(180+120*Math.sin(i*4))*t*(1-t);
          oval(x,y,5*hit,7*hit,'#bb531e');
          oval(x-1,y-2,2*hit,3*hit,'#ffc573');
        }
      }
    }
    c.restore();
  };
}
