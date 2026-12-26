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

(() => {
  const current=document.documentElement.dataset.release;
  if(!current)return;
  const check=document.getElementById('checkUpdates');
  const notice=document.getElementById('newRelease');
  const status=document.getElementById('releaseStatus');
  const label='Version '+current.slice(0,7);
  status.textContent=label;
  let lastCheck=0;
  async function checkRelease(manual){
    if(check.disabled)return;
    check.disabled=true;
    lastCheck=Date.now();
    if(manual)status.textContent='Checking for updates…';
    try{
      const response=await fetch('./version.json?t='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(12000)});
      if(!response.ok)throw Error();
      const {version}=await response.json();
      if(!/^[a-f0-9]{40}$/.test(version))throw Error();
      notice.hidden=version===current;
      status.textContent=notice.hidden?label+' · Up to date':'Update available · '+version.slice(0,7);
      if(!manual)return;
      const question=notice.hidden?'You have the latest version. Reload it from the server anyway?':'Install the latest update now?';
      if(!confirm(question+'\n\nFinish any test and save open edits first. Reloading discards unsaved input.'))return;
      const url=new URL('./index.html',location.href);
      url.searchParams.set('release',version);
      url.searchParams.set('refresh',Date.now());
      location.replace(url.href);
    }catch{
      status.textContent=label+' · Could not check. Reconnect and retry.';
      if(manual)alert('Could not reach GitHub Pages. Your workspace is still open. Try again when online.');
    }finally{check.disabled=false}
  }
  check.onclick=notice.onclick=()=>checkRelease(true);
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&Date.now()-lastCheck>60000)checkRelease(false);
  });
  window.addEventListener('online',()=>checkRelease(false));
  setInterval(()=>{if(!document.hidden)checkRelease(false)},15*60*1000);
  checkRelease(false);
})();
