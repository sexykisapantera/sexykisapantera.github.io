(() => {
  const pointer = document.querySelector('.pointer');
  const image = pointer.querySelector('img');
  const canvas = document.querySelector('#cursor-echo');
  const ctx = canvas.getContext('2d');
  const fine = matchMedia('(hover:hover) and (pointer:fine)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const background = document.querySelector('.gothic-background');
  const profile={life:440, length:225, width:10.5};
  let frame=0, last=null, distance=0;
  const sparks=[], path=[];
  let nextEmber=0, lastDraw=0;
  let vx=0, vy=0, turn=0, tilt=0, spin=0, glow=0;
  let steering=0, steeredAt=0;
  const rand=Math.random;
  // Pre-render the soft edge once. The trail itself follows the mouse's actual path.
  const halo=document.createElement('canvas');
  halo.width=halo.height=96;
  const brush=halo.getContext('2d');
  const gradient=brush.createRadialGradient(48,48,0,48,48,48);
  gradient.addColorStop(0,'#ff1018');
  gradient.addColorStop(.32,'#ed001678');
  gradient.addColorStop(1,'#a9000b00');
  brush.fillStyle=gradient;brush.fillRect(0,0,96,96);

  function ember(x,y,angle,burst,idle=false){
    const speed=burst?65+rand()*145:idle?32+rand()*47:25+rand()*84;
    sparks.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-18,
      start:performance.now(),life:idle?550+rand()*360:burst?400+rand()*350:260+rand()*270,
      size:.65+rand()*1.15,phase:rand()*6.28});
    if(sparks.length>100)sparks.shift();
  }
  function animate(){
    if(!frame && !reduced.matches)frame=requestAnimationFrame(draw);
  }
  function draw(now){
    frame=0;
    const idle=now-last.t>220;
    if(idle && !path.length && !tilt && !spin && now-lastDraw<32)return animate();
    const dt=lastDraw?Math.min(50,now-lastDraw):16;
    lastDraw=now;
    if(now-last.t>24){
      vx*=Math.exp(-dt/65); vy*=Math.exp(-dt/65);
    }
    turn*=Math.exp(-dt/110);
    const speed=Math.hypot(vx,vy);
    const target=Math.min(1,speed/.55);
    glow+=(target-glow)*(1-Math.exp(-dt/(target>glow?90:210)));
    // Release continuously from the last stroke, with zero initial slope.
    const elapsed=Math.max(0,now-steeredAt);
    const angle=steering*Math.exp(-((elapsed/245)**2));
    const damping=18, frequency=10;
    const seconds=dt/1000, decay=Math.exp(-damping*seconds);
    const sine=Math.sin(frequency*seconds)/frequency, cosine=Math.cos(frequency*seconds);
    const offset=tilt-angle;
    tilt=angle+decay*(offset*cosine+(spin+damping*offset)*sine);
    spin=decay*(spin*cosine-(damping*spin+(frequency**2+damping**2)*offset)*sine);
    if(Math.abs(angle)<.005 && Math.abs(tilt)<.015 && Math.abs(spin)<.25)tilt=spin=0;
    image.style.transform='translate(-50%,-50%) rotate('+tilt+'deg)';
    ctx.clearRect(0,0,640,640);
    if(idle && now>=nextEmber){
      const a=rand()*Math.PI*2;
      ember(last.x+10*Math.cos(a),last.y+10*Math.sin(a),a,false,true);
      nextEmber=now+115+rand()*160;
    }
    const radius=34+8*glow+2*Math.sin(now*.003);
    ctx.globalAlpha=.46+.13*glow+.045*Math.sin(now*.004);
    ctx.drawImage(halo,320-radius,320-radius,radius*2,radius*2);
    const {life,length,width}=profile;
    while(path.length && (now-path[0].t>=life || distance-path[0].s>=length))path.shift();
    const points=[];
    const span=path.length?distance-path[0].s:0;
    const intensity=glow*(1-Math.exp(-span/25));
    let previousDistance=distance-span;
    for(const p of path){
      const age=Math.max(0,now-p.t);
      const f=(1-Math.pow(age/life,1.5))*(1-Math.pow((distance-p.s)/length,1.3));
      const wave=Math.sin(p.s*.079+age*.023)+.45*Math.sin(p.s*.178-age*.031);
      const bend=(1-f)*wave*3.4;
      const px=320+p.x-last.x+p.nx*bend,py=320+p.y-last.y+p.ny*bend;
      const r=width*Math.pow(f,.65)*(1+.14*wave)*(.55+.45*intensity);
      points.push({px,py,r,f,p,wave});
      ctx.globalAlpha=.28*f*intensity*Math.min(1,(p.s-previousDistance)/3);
      previousDistance=p.s;
      ctx.drawImage(halo,px-r*3.4,py-r*3.4,r*6.8,r*6.8);
    }
    // Overlapping ribbons taper at different rates, leaving ragged wisps at the edges.
    ctx.lineCap='round';
    for(const strand of [0,-1,1,2]){
      let prev=null;
      for(const {px,py,r,f,p,wave} of points){
        const offset=strand===0?0:strand===2?r*.14*wave:strand*r*(.88+.36*wave);
        const x=px+p.nx*offset,y=py+p.ny*offset;
        if(prev){
          ctx.strokeStyle=strand===0?'#fa0018':strand===2?'#ff5540':'#ff182a';
          ctx.globalAlpha=intensity*f*(strand===0?.88:strand===2?.67:.55);
          ctx.lineWidth=Math.max(.1,r*(strand===0?1.57:strand===2?.46:.24));
          ctx.beginPath();ctx.moveTo(prev.x,prev.y);ctx.lineTo(x,y);ctx.stroke();
        }
        prev={x,y};
      }
    }
    for(let i=sparks.length-1;i>=0;i--){
      const s=sparks[i],age=Math.max(0,now-s.start),f=1-age/s.life;
      if(f<=0){sparks.splice(i,1);continue}
      const t=age/1000, drag=(1-Math.exp(-3*t))/3;
      const x=320+s.x-last.x+s.vx*drag+Math.sin(t*17+s.phase)*t*9;
      const y=320+s.y-last.y+s.vy*drag-65*t*t;
      ctx.globalAlpha=f;
      ctx.drawImage(halo,x-5,y-5,10,10);
      ctx.strokeStyle='rgb(255,'+Math.round(22+145*f*f)+',45)';
      ctx.lineWidth=s.size*Math.sqrt(f);
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-s.vx*.022*f,y-(s.vy-130*t)*.022*f);ctx.stroke();
    }
    ctx.globalAlpha=1;
    animate();
  }
  function reset(){
    last=null;distance=0;nextEmber=0;document.body.classList.remove('custom');
    vx=vy=turn=tilt=spin=glow=lastDraw=steering=steeredAt=0;
    image.style.removeProperty('transform');
    path.length=sparks.length=0;cancelAnimationFrame(frame);frame=0;
    ctx.clearRect(0,0,640,640);
  }
  function move(e){
    if(!fine.matches || e.pointerType==='touch' || !image.naturalWidth || document.hidden ||
      e.target.closest('video,dialog,input,textarea,select,[contenteditable=true]') ||
      document.querySelector('dialog[open]'))return reset();
    const x=e.clientX,y=e.clientY,t=performance.now();
    pointer.style.transform='translate3d('+x+'px,'+y+'px,0)';
    pointer.classList.toggle('hover',!!e.target.closest('a,button'));
    canvas.style.transform='translate3d('+(x-320)+'px,'+(y-320)+'px,0)';
    document.body.classList.add('custom');
    if(last && !reduced.matches){
      const dx=x-last.x,dy=y-last.y,d=Math.hypot(dx,dy);
      if(d>0){
        const elapsed=Math.max(1,Math.min(40,t-last.t));
        const blend=1-Math.exp(-elapsed/42);
        const oldSpeed=Math.hypot(vx,vy);
        const cross=(vx*dy-vy*dx)/(oldSpeed+.15)/d;
        turn=Math.max(-20,Math.min(20,turn+cross*Math.min(d,12)*.75));
        vx+=(dx/elapsed-vx)*blend;
        vy+=(dy/elapsed-vy)*blend;
        const lean=(vx-.35*vy)/(Math.hypot(vx,vy)+.22);
        steering=Math.max(-22,Math.min(22,14*lean+turn));
        steeredAt=t;
        const steps=Math.ceil(d/3),angle=Math.atan2(dy,dx);
        const start=Math.max(last.t,t-32);
        if(t-last.t>profile.life)path.length=0;
        if(!path.length)path.push({...last,t:start,s:distance,nx:-dy/d,ny:dx/d});
        for(let i=Math.max(1,steps-110);i<=steps;i++){
          const q=i/steps,px=last.x+dx*q,py=last.y+dy*q;
          path.push({x:px,y:py,t:start+(t-start)*q,s:distance+d*q,nx:-dy/d,ny:dx/d});
          if(rand()<d/steps/10)ember(px,py,angle+(rand()<.5?-1:1)*(1.2+rand()*1.3),false);
        }
        distance+=d;
      }
    }
    last={x,y,t};
    animate();
  }
  addEventListener('pointermove',move,{passive:true});
  addEventListener('pointerdown',e=>{
    move(e);
    if(!last || reduced.matches)return;
    for(let i=0;i<17;i++)ember(last.x,last.y,rand()*Math.PI*2,true);
    animate();
  });
  function sync(){
    reset();
    if(document.hidden || reduced.matches)background.pause();
    else background.play().catch(()=>{});
  }
  function resize(){
    const scale=Math.min(devicePixelRatio,2);
    canvas.width=canvas.height=Math.round(640*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
  }
  addEventListener('resize',resize);
  addEventListener('blur',reset);
  document.documentElement.addEventListener('pointerleave',reset);
  document.addEventListener('visibilitychange',sync);
  fine.addEventListener('change',reset);
  reduced.addEventListener('change',sync);
  new MutationObserver(()=>{if(document.querySelector('dialog[open]'))reset()})
    .observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  resize();sync();
})();
