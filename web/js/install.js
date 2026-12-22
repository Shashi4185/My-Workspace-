// Native installation prompt appears only when the browser supports and offers it.
(() => {
  const button = document.getElementById('installWorkspace');
  let installPrompt = null;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    if (button) button.hidden = false;
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    if (button) button.hidden = true;
  });
  if (button) button.addEventListener('click', async () => {
    if (!installPrompt) return;
    const prompt = installPrompt;
    installPrompt = null;
    button.hidden = true;
    try { await prompt.prompt(); } catch (error) { console.warn('Install prompt unavailable', error); }
  });
  // No private pages, API results, account details, or Firebase credentials are cached.
  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('./sw.js').catch(error => console.warn('App install service worker unavailable', error));
  }
})();
