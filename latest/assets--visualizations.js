
(function(){
  'use strict';
  var vizBtns = document.querySelectorAll('.viz-btn');
  var vizTitle = document.getElementById('vizTitle');
  var vizDesc = document.getElementById('vizDesc');
  var META = {
    electric:   { title: '<em>Electric Field</em>',    desc: "Radial field lines from a point charge — Coulomb's law in motion." },
    magnetic:   { title: '<em>Magnetic Field</em>',    desc: "Dipole field lines looping from north to south — Ampère's model." },
    gravity:    { title: '<em>Gravitational Field</em>', desc: 'Spacetime curvature well — mass bends the grid around it.' },
    wave:       { title: '<em>Wave Interference</em>', desc: 'Two coherent sources create constructive and destructive patterns.' },
    projectile: { title: '<em>Projectile Motion</em>',  desc: 'Launch angle and velocity define the parabolic trajectory.' },
    pendulum:   { title: '<em>Simple Pendulum</em>',    desc: 'Period depends only on length and gravity — never on mass.' }
  };
  window.__setVizMode = function(mode){
    vizBtns.forEach(function(b){ b.classList.toggle('on', b.dataset.viz === mode); });
    if(META[mode]){ vizTitle.innerHTML = META[mode].title; vizDesc.textContent = META[mode].desc; }
    if(window.__vizCycle) window.__vizCycle(mode);
  };
  vizBtns.forEach(function(b){
    b.addEventListener('click', function(){ window.__setVizMode(b.dataset.viz); });
  });
})();

window.srVizPaused=matchMedia('(prefers-reduced-motion: reduce)').matches;
const control=document.getElementById('vizPause');
function sync(){control.textContent=window.srVizPaused?'Play animation':'Pause animation';}
control.onclick=()=>{window.srVizPaused=!window.srVizPaused;sync();window.srRenderViz?.();};sync();
