'use strict';
(() => {
  const device = matchMedia('(prefers-reduced-motion: reduce)');
  const events = new EventTarget();
  const key = 'sr-motion-paused';
  let paused = false;
  try { paused = localStorage.getItem(key) === '1'; } catch {}
  let appliedDevice, appliedPause;
  function apply() {
    if (appliedDevice === device.matches && appliedPause === paused) return;
    appliedDevice = device.matches;
    appliedPause = paused;
    document.documentElement.toggleAttribute('data-quiet', device.matches || paused);
    events.dispatchEvent(new Event('change'));
  }
  window.srMotion = {
    get matches() { return device.matches || paused; },
    get paused() { return paused; },
    get system() { return device.matches; },
    refresh: apply,
    addEventListener: events.addEventListener.bind(events),
    setPaused(value) {
      paused = Boolean(value);
      try { localStorage.setItem(key, paused ? '1' : '0'); } catch {}
      apply();
    }
  };
  device.addEventListener('change', apply);
  addEventListener('pageshow',apply);
  addEventListener('focus',apply);
  document.addEventListener('visibilitychange',apply);
  addEventListener('storage', e => { if (e.key === key) { paused = e.newValue === '1'; apply(); } });
  apply();
})();
