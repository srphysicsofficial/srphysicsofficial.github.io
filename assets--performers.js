'use strict';
(()=>{
  const reduced=window.srMotion;
  const track=document.getElementById('resultTrack');
  const railButton=document.getElementById('railPlay');
  const counter=document.getElementById('railCount');
  if(!track || !railButton || !counter)return;
  const students=Array.from(track.children);
  const count=students.length;
  if(count>1){
    students.forEach((card,index)=>{
      card.dataset.student=String(index);
      card.setAttribute('role','group');
      card.setAttribute('aria-roledescription','slide');
      card.setAttribute('aria-label',(index+1)+' of '+count);
    });
    const copies=Math.min(2,count);
    function replica(card){
      const copy=card.cloneNode(true);
      copy.removeAttribute('aria-label');
      copy.setAttribute('aria-hidden','true');
      copy.setAttribute('inert','');
      for(const image of copy.querySelectorAll('img'))image.alt='';
      return copy;
    }
    track.prepend(...students.slice(-copies).map(replica));
    track.append(...students.slice(0,copies).map(replica));
    track.dataset.enhanced='';
    const cards=Array.from(track.children);
    let selected=copies, destination=null, previousSelection=-1;
    let playing=true, inView=false, touching=false;
    let lastWidth=0;
    let autoTimer=0, settleTimer=0, paintFrame=0;

    function leftFor(slot){
      const card=cards[slot];
      return card.offsetLeft+(card.offsetWidth-track.clientWidth)/2;
    }
    function mark(slot){
      if(slot===previousSelection)return;
      if(previousSelection>=0)cards[previousSelection].classList.remove('is-active');
      selected=slot;previousSelection=slot;
      cards[slot].classList.add('is-active');
      const index=Number(cards[slot].dataset.student);
      students.forEach((card,i)=>{
        if(i===index)card.setAttribute('aria-current','true');
        else card.removeAttribute('aria-current');
      });
      counter.textContent=String(index+1).padStart(2,'0')+' / '+String(count).padStart(2,'0');
    }
    function nearest(){
      let closest=0,best=Infinity;
      cards.forEach((card,i)=>{
        const distance=Math.abs(leftFor(i)-track.scrollLeft);
        if(distance<best){best=distance;closest=i;}
      });
      return closest;
    }
    function jump(slot){
      track.scrollTo({left:leftFor(slot),behavior:'instant'});
      mark(slot);
    }
    function schedule(){
      railButton.hidden=false;
      railButton.textContent=playing&&!reduced.paused?'Ⅱ':'▶';
      railButton.setAttribute('aria-label',playing&&!reduced.paused?'Pause automatic scrolling':'Play automatic scrolling');
      if(!autoTimer){
        autoTimer=setInterval(()=>{
          if(playing && inView && !touching && !reduced.paused && !document.hidden && destination===null)step(1);
        },4000);
      }
    }
    function settle(){
      if(touching)return;
      clearTimeout(settleTimer);
      const slot=nearest();
      const canonical=copies+Number(cards[slot].dataset.student);
      destination=null;
      if(slot!==canonical){
        // The same neighbour is on both sides of the seam.
        track.classList.add('is-realigning');
        jump(canonical);
        requestAnimationFrame(()=>requestAnimationFrame(()=>track.classList.remove('is-realigning')));
      }else mark(slot);
      schedule();
    }
    function moveTo(slot){
      clearTimeout(settleTimer);
      destination=slot;
      track.scrollTo({left:leftFor(slot),behavior:reduced.matches?'instant':'smooth'});
      settleTimer=setTimeout(settle,700);
    }
    function step(direction){
      const from=destination??selected;
      const next=from+direction;
      if(next>=0 && next<cards.length)moveTo(next);
      else{
        const canonical=copies+Number(cards[from].dataset.student);
        jump(canonical);
        moveTo(canonical+direction);
      }
    }
    track.addEventListener('scroll',()=>{
      clearTimeout(settleTimer);
      if(!paintFrame)paintFrame=requestAnimationFrame(()=>{paintFrame=0;mark(nearest());});
      settleTimer=setTimeout(settle,150);
    },{passive:true});
    track.addEventListener('pointerdown',()=>{touching=true;destination=null;schedule();});
    function release(){if(touching){touching=false;clearTimeout(settleTimer);settleTimer=setTimeout(settle,180);}}
    addEventListener('pointerup',release,{passive:true});
    addEventListener('pointercancel',release,{passive:true});
    addEventListener('blur',release);
    track.addEventListener('focus',()=>{schedule();});
    track.addEventListener('blur',()=>{schedule();});
    track.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
      e.preventDefault();
      
      if(e.key==='Home'||e.key==='End')moveTo(copies+(e.key==='Home'?0:count-1));
      else step(e.key==='ArrowRight'?1:-1);
    });
    railButton.onclick=()=>{
      if(reduced.paused){playing=true;reduced.setPaused(false);}
      else playing=!playing;
      touching=false;schedule();
    };
    document.querySelectorAll('[data-rail]').forEach(button=>{
      button.onclick=()=>step(Number(button.dataset.rail));
    });
    jump(copies);
    new ResizeObserver(()=>{
      if(Math.abs(track.clientWidth-lastWidth)<1)return;
      lastWidth=track.clientWidth;
      clearTimeout(settleTimer);
      destination=null;
      jump(copies+Number(cards[selected].dataset.student));
      schedule();
    }).observe(track);
    new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;schedule();}).observe(track);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)touching=false;else schedule();});
    reduced.addEventListener('change',schedule);
    schedule();
  }
})();
