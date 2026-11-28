
import * as THREE from "./assets--lab--three.module.min.js";
var isMobile = window.matchMedia('(max-width: 900px)').matches;
function glowTexture(){
  var s = 128; var c = document.createElement('canvas');
  c.width = c.height = s;
  var ctx = c.getContext('2d');
  var g = ctx.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);
  g.addColorStop(0,'rgba(255,236,186,1)');
  g.addColorStop(0.18,'rgba(245,196,81,0.75)');
  g.addColorStop(0.45,'rgba(245,196,81,0.16)');
  g.addColorStop(1,'rgba(245,196,81,0)');
  ctx.fillStyle = g; ctx.fillRect(0,0,s,s);
  return new THREE.CanvasTexture(c);
}
var GLOW = glowTexture();
(function visualizations(){
  var canvas = document.getElementById('viz-canvas');
  if(!canvas) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true}); }
  catch { document.getElementById('vizError').hidden=false; document.getElementById('vizPause').hidden=true; return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 1.9));
  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  scene.add(new THREE.AmbientLight(0xffffff, 0.4));
  var l1 = new THREE.PointLight(0xF5C451, 20, 30); l1.position.set(4, 4, 6); scene.add(l1);
  var l2 = new THREE.PointLight(0xB98A24, 10, 30); l2.position.set(-5, -3, 4); scene.add(l2);
  var root = new THREE.Group(); scene.add(root);
  var COL = { electric: 0xF5C451, magnetic: 0xFFE39B, gravity: 0xB98A24, wave: 0xF5C451, projectile: 0xFFE39B, pendulum: 0xF5C451 };
  function buildElectric(){
    var g = new THREE.Group();
    var core = new THREE.Mesh(new THREE.SphereGeometry(0.32, 22, 22),
      new THREE.MeshBasicMaterial({ color: 0xFFE39B, transparent: true, opacity: 0.95 }));
    g.add(core);
    var coreGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.9 }));
    coreGlow.scale.set(1.9, 1.9, 1); g.add(coreGlow);
    var lines = new THREE.Group();
    var N = isMobile ? 14 : 26;
    for(var i = 0; i < N; i++){
      var th = Math.random()*Math.PI*2, ph = Math.acos(2*Math.random()-1);
      var dir = new THREE.Vector3(Math.sin(ph)*Math.cos(th), Math.sin(ph)*Math.sin(th), Math.cos(ph));
      var len = 2.0 + Math.random()*1.6;
      var pts = [];
      for(var j = 0; j <= 12; j++){ var t = j/12; pts.push(new THREE.Vector3(dir.x*len*t, dir.y*len*t, dir.z*len*t)); }
      lines.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: COL.electric, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false })));
    }
    g.add(lines);
    var particles = new THREE.Group();
    var pMat = new THREE.MeshBasicMaterial({ color: 0xFFF3D0 });
    var pCount = isMobile ? 20 : 44;
    var pData = [];
    for(var k = 0; k < pCount; k++){
      var th2 = Math.random()*Math.PI*2, ph2 = Math.acos(2*Math.random()-1);
      var dir2 = new THREE.Vector3(Math.sin(ph2)*Math.cos(th2), Math.sin(ph2)*Math.sin(th2), Math.cos(ph2));
      var p = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), pMat);
      pData.push({ mesh: p, dir: dir2, t: Math.random(), speed: 0.22 + Math.random()*0.22 });
      particles.add(p);
    }
    g.add(particles);
    g.userData = { core: core, coreGlow: coreGlow, pData: pData };
    return g;
  }
  function buildMagnetic(){
    var g = new THREE.Group();
    var magH = 1.2, magR = 0.28;
    var north = new THREE.Mesh(new THREE.BoxGeometry(magR*2, magH, magR*2),
      new THREE.MeshStandardMaterial({ color: 0xF5C451, emissive: 0xF5C451, emissiveIntensity: 0.35, roughness: 0.4, metalness: 0.6 }));
    north.position.y = magH/2; g.add(north);
    var south = new THREE.Mesh(new THREE.BoxGeometry(magR*2, magH, magR*2),
      new THREE.MeshStandardMaterial({ color: 0x2A2A30, emissive: 0x111114, emissiveIntensity: 0.4, roughness: 0.5, metalness: 0.5 }));
    south.position.y = -magH/2; g.add(south);
    var lines = new THREE.Group();
    var planes = isMobile ? 5 : 8, perPlane = isMobile ? 3 : 4;
    for(var pi = 0; pi < planes; pi++){
      var planeRot = (pi/planes)*Math.PI*2;
      for(var li = 0; li < perPlane; li++){
        var R = 0.9 + li*0.55;
        var pts = [];
        for(var j = 0; j <= 72; j++){
          var a = (j/72)*Math.PI*2;
          pts.push(new THREE.Vector3(Math.sin(a)*R, Math.cos(a)*magH*1.05, 0));
        }
        var line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
          new THREE.LineBasicMaterial({ color: COL.magnetic, transparent: true, opacity: 0.24, blending: THREE.AdditiveBlending, depthWrite: false }));
        line.rotation.y = planeRot; lines.add(line);
      }
    }
    g.add(lines);
    var particles = new THREE.Group();
    var pMat = new THREE.MeshBasicMaterial({ color: 0xFFF3D0 });
    var pCount = isMobile ? 10 : 18;
    var pData = [];
    for(var k = 0; k < pCount; k++){
      var p = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), pMat);
      pData.push({ mesh: p, t: Math.random(), speed: 0.14 + Math.random()*0.14, R: 1.6 + Math.random()*1.4, plane: Math.random()*Math.PI*2 });
      particles.add(p);
    }
    g.add(particles);
    g.userData = { north: north, south: south, pData: pData, magH: magH };
    return g;
  }
  function buildGravity(){
    var g = new THREE.Group();
    var size = 7, seg = isMobile ? 26 : 40;
    var geo = new THREE.PlaneGeometry(size, size, seg, seg);
    var posAttr = geo.attributes.position;
    for(var i = 0; i < posAttr.count; i++){
      var x = posAttr.getX(i), y = posAttr.getY(i);
      var r = Math.sqrt(x*x + y*y);
      posAttr.setZ(i, -1.6 / (1 + r*r*0.55));
    }
    geo.computeVertexNormals();
    var grid = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: COL.gravity, wireframe: true, transparent: true, opacity: 0.3 }));
    grid.rotation.x = -Math.PI/2.35; grid.position.y = 0.4; g.add(grid);
    var mass = new THREE.Mesh(new THREE.SphereGeometry(0.42, 26, 26),
      new THREE.MeshStandardMaterial({ color: 0xF5C451, emissive: 0xF5C451, emissiveIntensity: 0.9, roughness: 0.35, metalness: 0.7 }));
    mass.position.y = -0.75; g.add(mass);
    var massGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.85 }));
    massGlow.scale.set(2.2, 2.2, 1); mass.add(massGlow);
    var orbit = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.005, 8, 140),
      new THREE.MeshBasicMaterial({ color: COL.gravity, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false }));
    orbit.rotation.x = Math.PI/2 + 0.1; orbit.position.y = -0.3; g.add(orbit);
    var sat = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 14), new THREE.MeshBasicMaterial({ color: 0xFFE39B }));
    g.add(sat);
    var satGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.9 }));
    satGlow.scale.set(1.3, 1.3, 1); sat.add(satGlow);
    var particles = new THREE.Group();
    var pMat = new THREE.MeshBasicMaterial({ color: 0xFFE39B });
    var pCount = isMobile ? 24 : 46;
    var pData = [];
    for(var k = 0; k < pCount; k++){
      var p = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), pMat);
      pData.push({ mesh: p, angle: Math.random()*Math.PI*2, r: 1.4 + Math.random()*2.4, y: 0.5 + Math.random()*2, speed: 0.1 + Math.random()*0.2, fall: 0.2 + Math.random()*0.4 });
      particles.add(p);
    }
    g.add(particles);
    g.userData = { mass: mass, massGlow: massGlow, orbit: orbit, sat: sat, pData: pData };
    return g;
  }
  function buildWave(){
    var g = new THREE.Group();
    var size = 8, seg = isMobile ? 60 : 90;
    var geo = new THREE.PlaneGeometry(size, size, seg, seg);
    var count = geo.attributes.position.count;
    var baseX = new Float32Array(count), baseY = new Float32Array(count);
    for(var i = 0; i < count; i++){
      baseX[i] = geo.attributes.position.getX(i);
      baseY[i] = geo.attributes.position.getY(i);
    }
    var waveMesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: COL.wave, wireframe: true, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false }));
    waveMesh.rotation.x = -Math.PI/2.2; g.add(waveMesh);
    var sA = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 16), new THREE.MeshBasicMaterial({ color: 0xFFE39B }));
    sA.position.set(-1.6, 0.05, 0); g.add(sA);
    var sB = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 16), new THREE.MeshBasicMaterial({ color: 0xFFE39B }));
    sB.position.set(1.6, 0.05, 0); g.add(sB);
    g.userData = { waveMesh: waveMesh, sA: sA, sB: sB, baseX: baseX, baseY: baseY, count: count };
    return g;
  }
  function buildProjectile(){
    var g = new THREE.Group();
    var ground = new THREE.Mesh(new THREE.PlaneGeometry(9, 0.5),
      new THREE.MeshBasicMaterial({ color: 0xF5C451, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false }));
    ground.rotation.x = -Math.PI/2; ground.position.y = -2.2; g.add(ground);
    var grid = new THREE.GridHelper(10, 20, 0xF5C451, 0x333333);
    grid.material.transparent = true; grid.material.opacity = 0.08; grid.position.y = -2.19; g.add(grid);
    var launcher = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.7, 12),
      new THREE.MeshStandardMaterial({ color: 0xF5C451, emissive: 0xF5C451, emissiveIntensity: 0.35, roughness: 0.4, metalness: 0.6 }));
    launcher.position.set(-4, -1.85, 0); launcher.rotation.z = -Math.PI/4; g.add(launcher);
    var ball = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 20),
      new THREE.MeshStandardMaterial({ color: 0xFFE39B, emissive: 0xFFE39B, emissiveIntensity: 0.8, roughness: 0.3 }));
    g.add(ball);
    var ballGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.85 }));
    ballGlow.scale.set(1.6, 1.6, 1); ball.add(ballGlow);
    var trailLen = 90;
    var trailGeo = new THREE.BufferGeometry();
    var trailPos = new Float32Array(trailLen * 3);
    for(var i = 0; i < trailLen; i++){ trailPos[i*3+1] = -999; }
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
    var trail = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ color: 0xF5C451, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }));
    g.add(trail);
    g.userData = { ball: ball, trail: trail, trailPos: trailPos, trailLen: trailLen, pos: new THREE.Vector3(-4, -1.85, 0), vel: new THREE.Vector3(3.4, 4.6, 0), g: -6.2, launched: false, timer: 0, trailIdx: 0 };
    return g;
  }
  function buildPendulum(){
    var g = new THREE.Group();
    var bar = new THREE.Mesh(new THREE.BoxGeometry(3, 0.05, 0.3),
      new THREE.MeshStandardMaterial({ color: 0xF5C451, emissive: 0xF5C451, emissiveIntensity: 0.3, roughness: 0.4, metalness: 0.6 }));
    bar.position.y = 2; g.add(bar);
    var pivot = new THREE.Group(); pivot.position.y = 2; g.add(pivot);
    var rodLen = 2.2;
    var rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, rodLen, 8),
      new THREE.MeshBasicMaterial({ color: 0xF5C451, transparent: true, opacity: 0.75 }));
    rod.position.y = -rodLen/2; pivot.add(rod);
    var bob = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 24),
      new THREE.MeshStandardMaterial({ color: 0xFFE39B, emissive: 0xFFE39B, emissiveIntensity: 1.0, roughness: 0.3, metalness: 0.5 }));
    bob.position.y = -rodLen; pivot.add(bob);
    var bobGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.85 }));
    bobGlow.scale.set(2.0, 2.0, 1); bob.add(bobGlow);
    var trailLen = 80;
    var trailGeo = new THREE.BufferGeometry();
    var trailPos = new Float32Array(trailLen * 3);
    for(var i = 0; i < trailLen; i++){ trailPos[i*3+1] = -999; }
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
    var trail = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ color: 0xF5C451, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false }));
    g.add(trail);
    g.userData = { pivot: pivot, bob: bob, trail: trail, trailPos: trailPos, trailLen: trailLen, theta: Math.PI/3, omega: 0, L: rodLen/2, g: 4.5, trailIdx: 0 };
    return g;
  }
  var builders = { electric: buildElectric, magnetic: buildMagnetic, gravity: buildGravity, wave: buildWave, projectile: buildProjectile, pendulum: buildPendulum };
  var currentMode = 'electric';
  var currentGroup, nextGroup;
  var transition = 1, transitioning = false;
  function setGroupOpacity(group, o){
    group.traverse(function(obj){
      if(obj.material){
        var mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach(function(m){
          if(m.userData.baseOpacity === undefined) m.userData.baseOpacity = m.opacity;
          m.transparent = true;
          m.opacity = m.userData.baseOpacity * o;
        });
      }
    });
  }
  function buildAndAdd(mode){
    var g = builders[mode]();
    g.visible = false; root.add(g); setGroupOpacity(g, 0);
    return g;
  }
  var groups = {
    electric: buildAndAdd('electric'),
    magnetic: buildAndAdd('magnetic'),
    gravity: buildAndAdd('gravity'),
    wave: buildAndAdd('wave'),
    projectile: buildAndAdd('projectile'),
    pendulum: buildAndAdd('pendulum')
  };
  currentGroup = groups.electric;
  currentGroup.visible = true;
  setGroupOpacity(currentGroup, 1);
  function applyMode(mode){
    if (mode === currentMode) return;
    if (transitioning) { currentGroup.visible=false; currentGroup=nextGroup; setGroupOpacity(currentGroup,1); transitioning=false; }
    nextGroup = groups[mode];
    nextGroup.visible = true;
    setGroupOpacity(nextGroup, 0);
    transition = 0; transitioning = true; currentMode = mode;
  }
  window.__vizCycle = function(mode){ applyMode(mode); if(window.srVizPaused) restart(); };
  function resize(){
    var w = canvas.clientWidth || 800, h = canvas.clientHeight || 380;
    renderer.setSize(w, h, false);
    camera.aspect = w/h; camera.updateProjectionMatrix();
    var s = Math.min(w/900, h/420);
    var scale = Math.max(0.55, Math.min(1.4, s*1.05));
    root.scale.setScalar(scale);
    if(w < 640){ camera.position.set(0, 2.6, 8.6); }
    else { camera.position.set(0, 1.4, 7.2); }
    camera.lookAt(0, -0.2, 0);
  }
  resize();
  window.addEventListener('resize', resize);
  var visible = false, frame=0;
  function restart(){cancelAnimationFrame(frame);tick();}
  window.srRenderViz=restart;
  document.addEventListener('visibilitychange', restart);
  var vio = new IntersectionObserver(function(es){ visible = es[0].isIntersecting; restart(); }, { threshold: 0.05 });
  vio.observe(canvas);
  var clock = new THREE.Clock();
  function tick(){
    if (visible && !document.hidden && !window.srVizPaused) frame = requestAnimationFrame(tick);
    if (!visible || document.hidden) return;
    var t = clock.getElapsedTime();
    if(transitioning){
      transition += window.srVizPaused ? 1 : 0.045;
      if(transition >= 1){
        transition = 1;
        setGroupOpacity(currentGroup, 0); currentGroup.visible = false;
        setGroupOpacity(nextGroup, 1); currentGroup = nextGroup; nextGroup = null;
        transitioning = false;
      } else {
        setGroupOpacity(currentGroup, 1 - transition);
        setGroupOpacity(nextGroup, transition);
      }
    }
    root.rotation.y = Math.sin(t*0.12)*0.18;
    if(groups.electric.visible){
      var d = groups.electric.userData;
      d.core.rotation.x = t*0.5; d.core.rotation.y = t*0.7;
      d.coreGlow.material.opacity = 0.75 + Math.sin(t*2.4)*0.2;
      d.pData.forEach(function(p){
        p.t += 0.0035*p.speed*3; if(p.t > 1) p.t -= 1;
        var r = 0.35 + p.t*2.6;
        p.mesh.position.set(p.dir.x*r, p.dir.y*r, p.dir.z*r);
        p.mesh.material.opacity = Math.sin(p.t*Math.PI);
      });
    }
    if(groups.magnetic.visible){
      var dm = groups.magnetic.userData;
      dm.north.rotation.y = Math.sin(t*0.4)*0.12;
      dm.south.rotation.y = Math.sin(t*0.4)*0.12;
      dm.pData.forEach(function(p){
        p.t += 0.0035*p.speed*3; if(p.t > 1) p.t -= 1;
        var a = p.t*Math.PI*2;
        var x = Math.sin(a)*p.R, y = Math.cos(a)*dm.magH*1.05;
        var c = Math.cos(p.plane), s = Math.sin(p.plane);
        p.mesh.position.set(x*c, y, x*s);
      });
    }
    if(groups.gravity.visible){
      var dg = groups.gravity.userData;
      var a2 = t*0.55;
      dg.sat.position.set(Math.cos(a2)*2.1, -0.3 + Math.sin(a2)*2.1*0.12, Math.sin(a2)*2.1);
      dg.orbit.rotation.z = t*0.06; dg.mass.rotation.y = t*0.4;
      dg.massGlow.material.opacity = 0.7 + Math.sin(t*2.1)*0.18;
      dg.pData.forEach(function(p){
        p.angle += 0.004*p.speed; p.r -= 0.004*p.fall; p.y -= 0.006*p.fall;
        if(p.r < 0.5){ p.r = 1.4 + Math.random()*2.4; p.y = 0.5 + Math.random()*2; }
        p.mesh.position.set(Math.cos(p.angle)*p.r, p.y - 0.4, Math.sin(p.angle)*p.r);
      });
    }
    if(groups.wave.visible){
      var dw = groups.wave.userData;
      var geoW = dw.waveMesh.geometry;
      var posAttr = geoW.attributes.position;
      var k = 2.4, omega = 4.2, amp = 0.55, ax = -1.6, bx = 1.6;
      for(var i = 0; i < dw.count; i++){
        var x = dw.baseX[i], y = dw.baseY[i];
        var rA = Math.sqrt((x-ax)*(x-ax) + y*y);
        var rB = Math.sqrt((x-bx)*(x-bx) + y*y);
        var zA = Math.sin(k*rA - omega*t) / (1 + rA*0.9);
        var zB = Math.sin(k*rB - omega*t) / (1 + rB*0.9);
        posAttr.setZ(i, (zA + zB) * amp);
      }
      posAttr.needsUpdate = true;
      geoW.computeVertexNormals();
      dw.sA.scale.setScalar(1 + Math.sin(t*6)*0.15);
      dw.sB.scale.setScalar(1 + Math.sin(t*6 + Math.PI)*0.15);
    }
    if(groups.projectile.visible){
      var dp = groups.projectile.userData;
      dp.timer += 1/60;
      if(!dp.launched){
        if(dp.timer > 1.2){
          dp.launched = true; dp.timer = 0;
          dp.pos.set(-4, -1.85, 0);
          dp.vel.set(3.4 + Math.random()*0.6, 4.4 + Math.random()*0.5, 0);
          for(var ii = 0; ii < dp.trailLen; ii++){ dp.trailPos[ii*3+1] = -999; }
          dp.trail.geometry.attributes.position.needsUpdate = true;
          dp.trailIdx = 0;
        }
      } else {
        dp.vel.y += dp.g * (1/60);
        dp.pos.x += dp.vel.x * (1/60);
        dp.pos.y += dp.vel.y * (1/60);
        dp.ball.position.copy(dp.pos);
        dp.trailIdx = (dp.trailIdx + 1) % dp.trailLen;
        dp.trailPos[dp.trailIdx*3] = dp.pos.x;
        dp.trailPos[dp.trailIdx*3+1] = dp.pos.y;
        dp.trailPos[dp.trailIdx*3+2] = dp.pos.z;
        dp.trail.geometry.attributes.position.needsUpdate = true;
        if(dp.pos.y < -2.2 || dp.pos.x > 5){ dp.launched = false; dp.timer = 0; }
      }
    }
    if(groups.pendulum.visible){
      var dpp = groups.pendulum.userData;
      var alpha = -(dpp.g / dpp.L) * Math.sin(dpp.theta);
      dpp.omega += alpha * (1/60);
      dpp.theta += dpp.omega * (1/60);
      dpp.omega *= 0.9995;
      dpp.pivot.rotation.z = dpp.theta;
      var bobWorld = new THREE.Vector3();
      dpp.bob.getWorldPosition(bobWorld);
      dpp.trailIdx = (dpp.trailIdx + 1) % dpp.trailLen;
      dpp.trailPos[dpp.trailIdx*3] = bobWorld.x;
      dpp.trailPos[dpp.trailIdx*3+1] = bobWorld.y;
      dpp.trailPos[dpp.trailIdx*3+2] = bobWorld.z;
      dpp.trail.geometry.attributes.position.needsUpdate = true;
    }
    renderer.render(scene, camera);
  }
  tick();
})();
