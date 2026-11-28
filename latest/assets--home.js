'use strict';
(() => {
  const reduced = window.srMotion;
  function watch(element, callback) {
    let visible = false;
    const sync = () => callback(visible && !document.hidden && !reduced.matches);
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    observer.observe(element);
    document.addEventListener('visibilitychange',sync); reduced.addEventListener('change',sync);
  }
  function slides(root, images, update, delay, pauseButton) {
    let index=0, enabled=false, hovered=false, timer, playing=true, initialized=false;
    let slideAnimations=[];
    function show(n) {
      const previous=index;
      index=(n+images.length)%images.length;
      slideAnimations.forEach(animation=>animation.cancel());
      slideAnimations=[];
      if (initialized && previous!==index && root.id==='gallerySlideshow' && !reduced.matches && images[index].animate) {
        const sign=n<previous?-1:1;
        const incoming=images[index],outgoing=images[previous];
        const timing={duration:600,easing:'cubic-bezier(.22,.75,.25,1)'};
        slideAnimations=[
          outgoing.animate([{opacity:1,transform:'translateX(0)'},{opacity:0,transform:'translateX('+(-sign*11)+'%)'}],timing),
          incoming.animate([{opacity:0,transform:'translateX('+(sign*17)+'%) scale(1.035)'},{opacity:1,transform:'translateX(0) scale(1)'}],timing)
        ];
      }
      initialized=true;
      images.forEach((img,i)=>{img.classList.toggle('active',i===index);img.setAttribute('aria-hidden',String(i!==index));});
      update(index);
    }
    function sync() {
      clearInterval(timer);
      if(playing && enabled && !hovered) timer=setInterval(()=>show(index+1),delay);
      if(pauseButton){
        pauseButton.hidden=reduced.matches;
        pauseButton.textContent=playing?'Ⅱ':'▶';
        pauseButton.setAttribute('aria-label',playing?'Pause slideshow':'Play slideshow');
      }
    }
    if(pauseButton) pauseButton.onclick=()=>{playing=!playing;sync();};
    root.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovered=true;sync();}}); root.addEventListener('pointerleave',()=>{hovered=false;sync();});
    watch(root,value=>{enabled=value;sync();});show(0);
    return {go(n){show(n);sync();},step(delta){show(index+delta);sync();}};
  }
  const portraitDots=[...document.querySelectorAll('[data-portrait]')];
  const portraits=slides(document.querySelector('.tutor-images'),[...document.querySelectorAll('.portrait-slide')],i=>{
    portraitDots.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));
  },5500);
  portraitDots.forEach((b,i)=>b.onclick=()=>portraits.go(i));
  const gallery=slides(document.getElementById('gallerySlideshow'),[...document.querySelectorAll('.gallery-slide')],i=>{
    document.getElementById('galleryCounter').textContent=String(i+1).padStart(2,'0')+' / 02';
    document.getElementById('galleryProgressFill').style.width=((i+1)*50)+'%';
  },5500,document.getElementById('galleryPlayToggle'));
  document.getElementById('galleryPrev').onclick=()=>gallery.step(-1);
  document.getElementById('galleryNext').onclick=()=>gallery.step(1);
  const role=document.getElementById('heroRoles');
  const roles=['Electrical and electronic engineer','Experienced physics lecturer','The leader in delivering Results','Sinhala & English Medium Class'];
  let roleTimer, roleIndex=0;watch(role,on=>{clearInterval(roleTimer);if(on)roleTimer=setInterval(()=>{roleIndex=(roleIndex+1)%roles.length;role.textContent=roles[roleIndex];},3800);});
})();
