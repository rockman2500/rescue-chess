'use strict';
(() => {
  const status = document.getElementById('offlineStatus');
  const install = document.getElementById('installGame');
  let promptEvent;
  const setReady = () => {
    status.classList.add('ready');
    status.textContent = 'Offline game cached · ready to test';
  };
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    promptEvent = e;
    install.hidden = false;
  });
  install.addEventListener('click', async () => {
    if (!promptEvent) return;
    try {
      await promptEvent.prompt();
      await promptEvent.userChoice;
    } finally {
      promptEvent = null;
      install.hidden = true;
    }
  });
  window.addEventListener('appinstalled', () => { install.hidden = true; promptEvent = null; });
  if (!('serviceWorker' in navigator) || !window.isSecureContext) {
    status.textContent = 'Offline caching unavailable in this browser or address.';
    return;
  }
  const timeout = setTimeout(() => {
    if (!navigator.serviceWorker.controller) status.textContent = 'Offline setup pending. Try reloading while online.';
  }, 15000);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (navigator.serviceWorker.controller) { clearTimeout(timeout); setReady(); }
  });
  navigator.serviceWorker.register('./sw.js').then(async () => {
    await navigator.serviceWorker.ready;
    if (navigator.serviceWorker.controller) { clearTimeout(timeout); setReady(); }
  }).catch(() => {
    clearTimeout(timeout);
    status.textContent = 'Offline setup failed. Game still works online.';
  });
})();
