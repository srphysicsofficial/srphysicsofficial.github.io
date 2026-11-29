'use strict';
(() => {
  const onLocalhost = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const hosted = 'https://baas.pythonanywhere.com';
  const local = 'http://' + location.hostname + ':5000';
  const candidates = onLocalhost ? [local, hosted] : [hosted];
  let connection;
  let base = '';
  let token = '';
  function remember(value) {
    token = value;
    try {
      const key = 'sr-staff-access@' + base;
      if (value) sessionStorage.setItem(key, value);
      else sessionStorage.removeItem(key);
    } catch {}
  }
  async function connect() {
    const failures = [];
    for (const candidate of candidates) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), candidate === hosted ? 9000 : 1800);
      try {
        const response = await fetch(candidate + '/healthz', {
          signal: controller.signal, cache: 'no-store', credentials: 'omit',
          headers: {Accept: 'application/json'}
        });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        if (!(response.headers.get('Content-Type') || '').includes('application/json')) {
          throw new Error('received HTML instead of the Flask API');
        }
        const health = await response.json();
        if (health.ok !== true || health.service !== 'SR Physics API') {
          throw new Error('a different application answered');
        }
        base = candidate;
        try { token = sessionStorage.getItem('sr-staff-access@' + base) || ''; } catch {}
        return;
      } catch (error) {
        const reason = error.name === 'AbortError' ? 'timed out'
          : error instanceof TypeError ? 'unreachable or blocked by CORS' : error.message;
        failures.push(candidate + ' — ' + reason);
      } finally { clearTimeout(timeout); }
    }
    throw new Error('Could not connect to the SR Physics API. ' + failures.join('. ')
      + '. Check the backend is running and allows this page origin: ' + location.origin + '.');
  }
  window.srFetch = async function(path, options = {}) {
    if (!path.startsWith('/api/')) throw new Error('Invalid API path.');
    if (!connection) connection = connect().catch(error => { connection = null; throw error; });
    await connection;
    const headers = new Headers(options.headers);
    headers.set('Accept', 'application/json');
    if (token && path.startsWith('/api/admin/') && path !== '/api/admin/login') {
      headers.set('Authorization', 'Bearer ' + token);
    }
    let response;
    try {
      response = await fetch(base + path, {
        ...options, headers, credentials: 'omit', cache: 'no-store',
        referrerPolicy: 'strict-origin-when-cross-origin'
      });
    } catch (error) {
      if (error.name === 'AbortError') throw error;
      throw new Error('Connection to ' + base + ' failed. Check the backend and CORS configuration. '
        + 'If you were submitting a form, check whether it was saved before submitting again.');
    }
    if (response.status !== 204 && !(response.headers.get('Content-Type') || '').includes('application/json')) {
      throw new Error('Expected JSON from ' + base + path + ', but received another format (HTTP '
        + response.status + '). Check the PythonAnywhere WSGI configuration or the server using port 5000.');
    }
    if (path === '/api/admin/login' && response.ok) remember((await response.clone().json()).token || '');
    if ((path === '/api/admin/logout' && response.ok) || (response.status === 401 && path.startsWith('/api/admin/'))) remember('');
    return response;
  };
})();
