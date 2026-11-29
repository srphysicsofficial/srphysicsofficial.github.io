'use strict';
(() => {
  const preference = window.srMotion;
  const toggle = document.querySelector('.motion-toggle');
  function syncToggle() {
    toggle.hidden = preference.system;
    const label = preference.matches ? 'Resume decorative motion' : 'Pause decorative motion';
    toggle.setAttribute('aria-label',label); toggle.title=label;
  }
  toggle.addEventListener('click',()=>preference.setPaused(!preference.matches));
  preference.addEventListener('change',syncToggle); syncToggle();
  if (self !== top) return;
  const canvas = document.getElementById('spectralField');
  const context = canvas.getContext('2d', {alpha:true});
  if (context) {
    // Paint one soft optical crescent to a small reusable texture. On each
    // frame only its position, angle and a broad pool of light change.
    const lens = document.createElement('canvas');
    lens.width = 760;
    lens.height = 440;
    const ink = lens.getContext('2d');
    const cx = 380, cy = 224;
    ink.save();
    ink.translate(cx, cy);
    ink.scale(1,.55);
    const rim = ink.createRadialGradient(0,0,0,0,0,364);
    rim.addColorStop(0,'rgba(113,70,154,0)');
    rim.addColorStop(.72,'rgba(113,70,154,0)');
    rim.addColorStop(.86,'rgba(133,77,173,.10)');
    rim.addColorStop(.94,'rgba(174,119,220,.48)');
    rim.addColorStop(.963,'rgba(226,200,246,.64)');
    rim.addColorStop(.974,'rgba(184,140,219,.28)');
    rim.addColorStop(1,'rgba(127,79,167,0)');
    ink.fillStyle = rim;
    ink.fillRect(-364,-364,728,728);
    ink.restore();
    // Let the far side of the lens disappear into the page.
    ink.globalCompositeOperation='destination-in';
    const taper=ink.createLinearGradient(100,50,560,350);
    taper.addColorStop(0,'rgba(0,0,0,.04)');
    taper.addColorStop(.49,'rgba(0,0,0,.30)');
    taper.addColorStop(1,'rgba(0,0,0,1)');
    ink.fillStyle=taper;
    ink.fillRect(0,0,lens.width,lens.height);

    const glow=document.createElement('canvas');
    glow.width=glow.height=192;
    const light=glow.getContext('2d');
    const soft=light.createRadialGradient(96,96,0,96,96,96);
    soft.addColorStop(0,'rgba(127,80,169,.30)');
    soft.addColorStop(.45,'rgba(103,65,146,.15)');
    soft.addColorStop(1,'rgba(103,65,146,0)');
    light.fillStyle=soft;
    light.fillRect(0,0,192,192);
    let x=.58, y=.52, aimX=x, aimY=y, time=0, previous=0, frame=0, timer=0;
    function draw() {
      const w=canvas.width, h=canvas.height;
      context.clearRect(0,0,w,h);
      context.drawImage(glow,(x-.53)*w,(y-.50)*h,1.06*w,h);
      const drift=Math.sin(time*.19);
      const span=Math.max(w*1.12,h*.86);
      context.save();
      context.translate(w*(.62+(x-.5)*.26)+drift*w*.035,h*(.51+(y-.5)*.26));
      context.rotate(-.31+(x-.5)*.18+Math.sin(time*.16)*.065);
      context.drawImage(lens,-span/2,-span*.29,span,span*.58);
      context.restore();
    }
    function resize(){
      const ratio=Math.min(1,830/Math.max(1,canvas.clientWidth),610/Math.max(1,canvas.clientHeight));
      canvas.width=Math.max(1,Math.round(canvas.clientWidth*ratio));
      canvas.height=Math.max(1,Math.round(canvas.clientHeight*ratio));
      draw();
    }
    function stop(){
      clearTimeout(timer);cancelAnimationFrame(frame);previous=frame=timer=0;
    }
    function tick(now){
      frame=0;
      preference.refresh();
      if(document.hidden || preference.matches)return;
      const dt=previous?Math.min((now-previous)/1000,.12):0;
      previous=now;time+=dt;
      const follow=1-Math.exp(-dt*5.4);
      x+=(aimX-x)*follow;y+=(aimY-y)*follow;
      draw();
      const following=Math.abs(aimX-x)+Math.abs(aimY-y)>.014;
      timer=setTimeout(()=>{frame=requestAnimationFrame(tick);},following?17:56);
    }
    function sync(){
      stop();
      if(!document.hidden && !preference.matches)frame=requestAnimationFrame(tick);
      else if(!document.hidden)draw();
    }
    function recenter(){aimX=.58;aimY=.52;}
    addEventListener('pointermove',e=>{
      if(e.pointerType==='touch'||preference.matches)return;
      aimX=e.clientX/innerWidth;aimY=e.clientY/innerHeight;
    },{passive:true});
    document.documentElement.addEventListener('pointerleave',recenter);
    addEventListener('blur',recenter);
    new ResizeObserver(resize).observe(canvas);
    resize();sync();
    document.addEventListener('visibilitychange',sync);
    preference.addEventListener('change',sync);
    addEventListener('pagehide',stop);addEventListener('pageshow',sync);
  }

  // Saved and cross-origin routes keep ordinary browser navigation. Cards
  // follow the pointer only on devices that actually have hover input.
  const hoverMedia=matchMedia('(hover:hover) and (pointer:fine)');
  const selector='.feature-card,.content-card,.student-card,.review-card,.story-card,.sr-story-previews>a,.sr-service-grid>a,.tg-card,.cover-plate';
  let current=null, hoverFrame=0, clientX=0, clientY=0;
  function reset(){
    if(hoverFrame)cancelAnimationFrame(hoverFrame);hoverFrame=0;
    if(current){current.classList.remove('field-hover');for(const key of ['--tilt-x','--tilt-y','--spot-x','--spot-y'])current.style.removeProperty(key);}
    current=null;
  }
  function point(){
    hoverFrame=0;if(!current)return;
    if(!current.contains(document.elementFromPoint(clientX,clientY))){reset();return;}
    const r=current.getBoundingClientRect(), x=Math.max(0,Math.min(1,(clientX-r.left)/r.width)), y=Math.max(0,Math.min(1,(clientY-r.top)/r.height));
    current.style.setProperty('--tilt-x',((.5-y)*7).toFixed(2)+'deg');current.style.setProperty('--tilt-y',((x-.5)*9).toFixed(2)+'deg');
    current.style.setProperty('--spot-x',(x*100).toFixed(1)+'%');current.style.setProperty('--spot-y',(y*100).toFixed(1)+'%');
  }
  document.addEventListener('pointermove', e=>{
    if(preference.matches||!hoverMedia.matches||e.pointerType==='touch')return;
    const card=e.target.closest?.(selector)||null;
    if(card!==current){reset();current=card;if(card)card.classList.add('field-hover');}
    if(!card)return;
    clientX=e.clientX;clientY=e.clientY;if(!hoverFrame)hoverFrame=requestAnimationFrame(point);
  },{passive:true});
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget || (current && !current.contains(e.relatedTarget)))reset();});
  addEventListener('scroll',()=>{if(current&&!hoverFrame)hoverFrame=requestAnimationFrame(point);},{passive:true});
  preference.addEventListener('change',reset);
})();
