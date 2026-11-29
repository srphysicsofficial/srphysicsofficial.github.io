'use strict';
(() => {
  const loader = document.getElementById('loader');
  if (loader) {
    if (document.documentElement.classList.contains('first-visit')) {
      loader.addEventListener('animationend', e => { if (e.target === loader) loader.remove(); });
      setTimeout(() => loader.remove(), 1250);
    } else loader.remove();
  }
  const menu = document.querySelector('.site-menu');
  const close = () => { menu.open = false; };
  document.addEventListener('click', e => { if (menu.open && (!menu.contains(e.target) || e.target.closest('a'))) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { close(); menu.querySelector('summary').focus(); } });
})();

(() => {
  if (self !== top) return;
  const progress = document.createElement('div');
  progress.className = 'reading-progress';
  progress.setAttribute('aria-hidden','true');
  document.body.append(progress);
  const back = document.createElement('a');
  back.href='#top'; back.className='floating-top'; back.textContent='↑';
  back.setAttribute('aria-label','Back to top');back.hidden=true;document.body.append(back);
  let queued = false;
  function update() {
    const length=document.documentElement.scrollHeight-innerHeight;
    const proportion=length>0?scrollY/length:0;
    progress.style.transform='scaleX('+Math.min(1,Math.max(0,proportion))+')';
    back.hidden=scrollY<innerHeight*1.2 || proportion>.97;
    queued=false;
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(update);}}
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);update();
})();
