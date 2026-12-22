// Coordinates are in the empty glass image's 710 x 780 space.
// The canvas extends above and right so the spout and liquid share one origin.
const step = (a,b,p)=>{
  const t = Math.min(1,Math.max(0,(p-a)/(b-a)));
  return t*t*(3-2*t);
};

export async function prepare(canvas) {
  const kettle = new Image();
  kettle.src = '/assets/kettle.webp';
  const glass = canvas.parentElement.querySelector('img');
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

  let last;
  function draw(p){
    if(last===p) return;
    last=p;
    ctx.clearRect(0,-780,1420,1560);
    if (!p) return;
    const enter=step(0,.17,p)*(1-step(.9,1,p));
    const tilt=step(.09,.24,p)*(1-step(.82,.94,p));
    const flow=step(.185,.24,p)*(1-step(.82,.9,p));
    const fill=Math.min(1,Math.max(0,(p-.23)/.64));
    // A tapered glass fills faster near the base.
    const y=598-454*(1.39*fill-.39*fill*fill);
    if (fill) tea(y,flow,p);
    // Wisps emerge as the kettle lifts away.
    if(p>.82){
      ctx.save();
      ctx.globalAlpha=step(.82,.98,p);
      for(let i=0;i<3;i++){
        const x=cx-83+i*83;
        const drift=Math.sin(p*20+i)*37;
        const mist=ctx.createLinearGradient(0,100,0,-105);
        mist.addColorStop(0,'#fffefa00');
        mist.addColorStop(.48,'#ffffffac');
        mist.addColorStop(1,'#ffffff00');
        ctx.beginPath();
        ctx.moveTo(x,100);
        ctx.bezierCurveTo(x+drift,33,x-drift,-10,x+drift,-105);
        ctx.bezierCurveTo(x-drift+35,-10,x+drift+18,33,x,100);
        ctx.fillStyle=mist;
        ctx.fill();
      }
      ctx.restore();
    }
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
  return {draw,dispose(){draw(0)}};
}
