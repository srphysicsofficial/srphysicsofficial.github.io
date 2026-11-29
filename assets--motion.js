'use strict';
(() => {
  if (window.top !== window.self || !('IntersectionObserver' in window)) return;
  const reduced = window.srMotion;
  const stage = document.querySelector('main');
  if (!stage) return;

  // Effects start only after entry. The underlying document is always readable.
  const reveals = [
    ['.section-heading, .sr-section-heading, .telegram-header, .callout', 'rise'],
    ['.about-copy, .sr-news article', 'right'],
    ['.tutor-images, .tg-card', 'left'],
    ['.review-card','alternate'],
    ['.program-list article','rule'],
    ['.gallery-slideshow','shutter'],
    ['.feature-card, .story-card, .sr-story-previews>a','print'],
    ['.community-grid>.panel, .sr-service-grid>a, #simulationsList>.content-card, .session-card','fold'],
    ['.result-year-heading', 'left'],
  ];
  const entered = new WeakSet();
  const revealObserver = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      revealObserver.unobserve(target);
      entered.add(target);
      if (!reduced.matches) target.classList.add('motion-enter');
    }
  }, {threshold:0, rootMargin:'0px 0px -4% 0px'});

  function observeElements(root) {
    if (reduced.matches) return;
    for (const [selector, effect] of reveals) {
      root.querySelectorAll(selector).forEach((node, index) => {
        if (entered.has(node)) return;
        node.dataset.motion = effect === 'alternate' ? (index % 2 ? 'right' : 'left') : effect;
        if (effect === 'print' || effect === 'fold') {
          node.style.setProperty('--stagger', (index % 3) * 58 + 'ms');
        }
        revealObserver.observe(node);
      });
    }
  }
  // Crossing a chapter boundary triggers one short screen-sized reveal. All
  // content remains laid out and pointer-accessible underneath the curtain.
  const chapters = [...stage.querySelectorAll('[data-curtain]')];
  const played = new WeakSet();
  const curtainObserver = new IntersectionObserver(entries=>{
    for (const entry of entries) {
      if (!entry.isIntersecting || reduced.matches || played.has(entry.target)) continue;
      const chapter=entry.target;
      // Jump links and restored scroll positions may land deep inside a chapter.
      if (entry.boundingClientRect.top < -80) continue;
      played.add(chapter); curtainObserver.unobserve(chapter);
      chapter.classList.add('chapter-playing');
      window.setTimeout(()=>chapter.classList.remove('chapter-playing'),1100);
    }
  },{rootMargin:'0px 0px -20% 0px',threshold:0});
  chapters.forEach(chapter=>curtainObserver.observe(chapter));
  const lists = ['simulationsList','sessionsList','homeNews','storyGrid'];
  for (const id of lists) {
    const list = document.getElementById(id);
    if (list) new MutationObserver(records => {
      // A filtered list discards its previous cards. Release them immediately.
      for (const record of records) {
        for (const child of record.removedNodes) {
          if (child.nodeType === Node.ELEMENT_NODE) revealObserver.unobserve(child);
        }
      }
      observeElements(list);
    }).observe(list,{childList:true});
  }

  // Read the small set of scene rectangles together on scroll or resize.
  // An instant jump to a section must use the new viewport on its first frame.
  const scenes = new Map();
  let frame = 0;
  const clamp = value => Math.min(1,Math.max(0,value));
  const round = value => Math.round(value*10)/10;
  function paint() {
    frame=0;
    if (document.hidden || reduced.matches) return;
    const height = innerHeight;
    const positions = Array.from(scenes.keys(), node => [node,node.getBoundingClientRect()]);
    for (const [node,rect] of positions) {
      const progress = clamp((height-rect.top)/(height+rect.height));
      scenes.get(node)(progress,rect);
    }
  }
  function schedule() {
    if (!frame && scenes.size && !reduced.matches && !document.hidden) frame=requestAnimationFrame(paint);
  }
  const observer = new ResizeObserver(schedule);

  function scene(node,draw) {
    if (!node) return;
    scenes.set(node,draw);
    observer.observe(node);
  }
  const cover = document.querySelector('.cover-plate');
  scene(cover, (progress,rect)=>{
    const amount=clamp(Math.max(-rect.top+50,0)/Math.max(rect.height,1));
    cover.style.setProperty('--travel',round(amount*rect.height*.026)+'px');
    cover.style.setProperty('--angle',round(amount*95)+'deg');
  });
  const programme = document.querySelector('#projects');
  const instrument = programme?.querySelector('.programme-instrument');
  if (instrument) scene(programme, progress=>{
    instrument.style.setProperty('--phase',round(progress*100)+'deg');
    instrument.style.setProperty('--position',round(progress*100)+'%');
  });
  const heroCopy=document.querySelector('.cover-copy');
  if (heroCopy) scene(document.getElementById('home'), (progress,rect)=>{
    const leaving=clamp(-rect.top/Math.max(1,rect.height));
    heroCopy.style.setProperty('--type-drift',round(leaving*(innerWidth<680?45:152))+'px');
    heroCopy.style.setProperty('--type-tip',round(leaving*-4)+'deg');
  });
  const gallery = document.getElementById('gallerySlideshow');
  scene(gallery, (progress,rect)=>{
    // The two margins retract as the photograph reaches the centre of the screen.
    const opening=clamp((innerHeight*.94-rect.top)/Math.min(innerHeight*.67,rect.height+1));
    gallery.style.setProperty('--wing', (1-opening).toFixed(3));
  });
  const plate = document.querySelector('.page-head .page-plate');
  scene(plate,progress=>plate.style.setProperty('--angle',round((progress-.5)*52)+'deg'));

  function motionPreference() {
    if (reduced.matches) {
      revealObserver.disconnect();
      document.querySelectorAll('.motion-enter').forEach(n=>n.classList.remove('motion-enter'));
      if (frame) cancelAnimationFrame(frame);
      frame=0;
    } else {
      observeElements(stage);
      schedule();
    }
  }
  observeElements(stage);
  reduced.addEventListener('change',motionPreference);
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  document.addEventListener('visibilitychange',schedule);
  addEventListener('pageshow',schedule);
})();
