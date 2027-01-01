// Firebase web configuration is a public app identifier; access is enforced by Authentication and Firestore rules.
const config={
 apiKey:"AIzaSyBZIgaHaZyyqdEH9NebQ5IIVaOYOfZbqZs",
 authDomain:"processos-33f30.firebaseapp.com",
 projectId:"processos-33f30",
 storageBucket:"processos-33f30.firebasestorage.app",
 messagingSenderId:"593137402771",
 appId:"1:593137402771:web:de5053445e4d78d3e41e66"
};
// Public OAuth web client ID for the same Firebase project. Never include a client secret.
const GOOGLE_WEB_CLIENT_ID='593137402771-jsphi95r240r990jppqhovdv9mdurvm1.apps.googleusercontent.com';
let googleLibrary,googleInitialized=false;
const appBridge=window.nnpApp;
const rootUrl='https://www.gstatic.com/firebasejs/12.16.0/';
const clone=x=>JSON.parse(JSON.stringify(x));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const cacheKey=uid=>'nnp-firebase-v1:'+uid;
let sdk,auth,firestore,user,ref,unsub,base=null,revision=0,desired=null,dirty=false,busy=false,timer,conflict=false,remotePending=false,ready=false,initializing=false,epoch=0,errorMsg='',status='Loading Firebase…';
function setStatus(v,error=''){status=v;errorMsg=error;render()}
function text(el,v){if(el)el.textContent=v}
function button(label,fn){let b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=label;b.onclick=fn;return b}
function render(){
 text(document.getElementById('syncHeaderLabel'),status==='Synced'?'Synced':user?'Sync':'Connect');
 const shortcut=document.getElementById('syncShortcut');if(shortcut)shortcut.title=status+(errorMsg?' — '+errorMsg:'');
 const panel=document.getElementById('syncPanel');if(!panel)return;
 panel.replaceChildren();
 const h=document.createElement('h3');h.textContent='Cloud sync';panel.append(h);
 const state=document.createElement('p');state.className='sync-state';state.textContent=status;panel.append(state);
 const detail=document.createElement('p');detail.className='muted small';detail.textContent=errorMsg||(user?'Google account: '+(user.email||'Connected'):'Connect Google to sync your projects between devices.');panel.append(detail);
 const actions=document.createElement('div');actions.className='actions';panel.append(actions);
 if(!sdk){if(status!=='Loading Firebase…')actions.append(button('Retry connection',initialize));return}
 if(!user){
  if(!initializing){
   mountGoogleButton(actions);
   actions.append(button('Try Firebase popup (fallback)',connectPopup));
   const help=document.createElement('p');help.className='hint';help.textContent='Use Sign in with Google in a regular Chrome tab. On supported Chrome versions the browser manages account selection without a separate Firebase popup.';panel.append(help);
  }
  return;
 }
 if(initializing)return;
 if(conflict||remotePending){actions.append(button('Load cloud copy',loadCloud),button('Keep this device',keepDevice));}
 else if(dirty||!ready||errorMsg)actions.append(button('Retry sync',retry));
 else actions.append(button('Sync now',retry));
 actions.append(button('Disconnect Google',disconnect));
 try{if(localStorage.getItem(cacheKey(user.uid)+':previous'))actions.append(button('Export recovery copy',exportRecovery))}catch(e){}
 if(conflict||remotePending){const p=document.createElement('p');p.className='hint';p.textContent='Cloud changes detected. Choose which copy to use. Your device data is backed up before replacing it.';panel.append(p)}
}
function cache(){
 if(!user||!desired)return;
 try{localStorage.setItem(cacheKey(user.uid),JSON.stringify({state:desired,base,revision,dirty}))}
 catch(e){setStatus('Device storage full','Export a backup before leaving; pending changes are not cached.')}
}
function loadCache(uid){try{return JSON.parse(localStorage.getItem(cacheKey(uid))||'null')}catch(e){return null}}
function encode(x){const s=JSON.stringify(x);if(new TextEncoder().encode(s).length>850000)throw new Error('A project or profile is too large for this sync version. Export a backup and reduce the size before retrying.');return s}
function validate(data){
 if(!data||!data.profile||!Array.isArray(data.projects))throw new Error('Invalid workspace data.');
 const ids=new Set();for(const p of data.projects){if(typeof p.id!=='string'||!p.id||p.id.includes('/')||ids.has(p.id)||!Array.isArray(p.tasks)||!Array.isArray(p.history))throw new Error('Invalid project data.');ids.add(p.id)}
 return data
}
function rootRef(uid){return sdk.doc(firestore,'users',uid,'nenu_na_piccha','workspace')}
function projectRef(id){return sdk.doc(ref,'projects',id)}
async function readCloud(){
 const sourceRef=ref;
 for(let tries=0;tries<3;tries++){
  const snap=await sdk.getDocFromServer(sourceRef);
  if(!snap.exists())return {revision:0,state:null};
  const m=snap.data();
  if(!Array.isArray(m.projectIds)||typeof m.profileJson!=='string'||!Number.isInteger(m.revision))throw new Error('Unsupported cloud workspace format.');
  const docs=await Promise.all(m.projectIds.map(id=>sdk.getDocFromServer(sdk.doc(sourceRef,'projects',id))));
  const again=await sdk.getDocFromServer(sourceRef);
  if(!again.exists()||again.data().revision!==m.revision)continue;
  if(docs.some(d=>!d.exists()))throw new Error('A cloud project is missing; your device copy is unchanged.');
  return {revision:m.revision,state:validate({profile:JSON.parse(m.profileJson),last:m.last||null,projects:docs.map(d=>JSON.parse(d.data().json))})};
 }
 throw new Error('Cloud changed during sync. Try again.');
}
function adopt(remote,goHome=false,resumeAccount){
 base=clone(remote.state);desired=clone(remote.state);revision=remote.revision;dirty=window.nnpLifestyle.ensure(desired);conflict=false;remotePending=false;ready=true;cache();appBridge.setState(desired,{goHome,resumeAccount});setStatus(dirty?'Saved locally · syncing':'Synced');if(dirty)schedule()
}
function schedule(){clearTimeout(timer);if(!user||!ready||conflict||remotePending)return;timer=setTimeout(flush,900)}
function save(state){
 if(!user||!desired)return false;
 desired=clone(state);dirty=!same(desired,base);cache();
 if(dirty){if(conflict||remotePending)setStatus('Sync conflict');else{setStatus(ready?'Saved locally · syncing':'Saved locally · sync paused');schedule()}}else if(ready&&!conflict&&!remotePending&&!busy){setStatus('Synced')}
 return true;
}
async function flush(){
 if(!user||!ready||!dirty||busy||conflict||remotePending)return;
 clearTimeout(timer);busy=true;const token=epoch, targetRef=ref;const snapshot=clone(desired),expected=revision,prior=base;
 try{
  validate(snapshot);const profileJson=encode(snapshot.profile), projects=snapshot.projects.map(p=>({id:p.id,json:encode(p)}));
  if(projects.length>400)throw new Error('Too many projects for one sync operation.');
  const next=await sdk.runTransaction(firestore,async tx=>{
   const r=await tx.get(targetRef);const actual=r.exists()?r.data().revision:0;
   if(actual!==expected){const e=new Error('Another device changed this workspace.');e.code='nnp/conflict';throw e}
   for(const p of projects){if(!prior||!same(prior.projects.find(x=>x.id===p.id),snapshot.projects.find(x=>x.id===p.id)))tx.set(sdk.doc(targetRef,'projects',p.id),{json:p.json});}
   tx.set(targetRef,{revision:expected+1,profileJson,last:snapshot.last||null,projectIds:projects.map(p=>p.id),updatedAt:sdk.serverTimestamp()});
   return expected+1;
  });
  if(token!==epoch)return;
  revision=next;base=snapshot;dirty=!same(desired,base);cache();setStatus(dirty?'Saved locally · syncing':'Synced');
 }catch(e){
  if(token!==epoch)return;
  if(e.code==='nnp/conflict'){conflict=true;setStatus('Sync conflict','Another device changed this workspace. Choose a copy to continue.')}
  else setStatus('Saved locally · sync failed',friendly(e));
 }finally{if(token===epoch){busy=false;if(dirty&&!conflict&&!remotePending&&!errorMsg)schedule();}}
}
function friendly(e){const code=e?.code||'';if(code==='permission-denied')return 'Firestore permission denied. Check the user-scoped security rules.';if(code==='auth/unauthorized-domain')return 'Add this site domain to Firebase Authentication authorized domains.';if(code==='auth/popup-closed-by-user')return 'Google sign-in was closed. Try again.';if(code==='auth/popup-blocked')return 'The popup was blocked. Allow popups for this website in Chrome and try again.';if(code==='auth/redirect-cancelled-by-user')return 'The sign-in was cancelled. Try again.';if(code==='unavailable'||code==='auth/network-request-failed')return 'Network unavailable. Your local changes are retained.';return e?.message||'The connection failed. Try again.'}
async function initializeUser(next){
 const position=window.sectionSync.connect(sdk,firestore,next?.uid);
 practiceCloud.connect(sdk,firestore,next?.uid);
 const previousUser=user;const token=++epoch;clearTimeout(timer);unsub?.();unsub=null;busy=false;ready=false;dirty=false;base=null;desired=null;revision=0;conflict=false;remotePending=false;user=next;
 if(!next){initializing=false;ref=null;setStatus('Not connected');if(previousUser)appBridge.setState(appBridge.getLegacy(),{goHome:true,resumeAccount:null});return}
 initializing=true;ref=rootRef(next.uid);setStatus('Connecting…');
 const cached=loadCache(next.uid);
 try{
  const [remote]=await Promise.all([readCloud(),position]);if(token!==epoch)return;
  if(cached?.dirty&&cached.state){
    desired=validate(cached.state);window.nnpLifestyle.ensure(desired);base=cached.base;revision=cached.revision||0;dirty=true;ready=true;appBridge.setState(desired,{goHome:true,resumeAccount:next.uid});
    if(revision!==remote.revision){conflict=true;setStatus('Sync conflict','Unsynced device changes are safe. Choose which copy to keep.')}else{setStatus(ready?'Saved locally · syncing':'Saved locally · sync paused');schedule()}
  }else if(remote.state){adopt(remote,true,next.uid)}
  else{
    const legacy=appBridge.getLegacy();
    const use=confirm('Create your Firebase workspace using the projects and profile on this device? Choose Cancel to start with a fresh default workspace. Your existing device data will remain available.');
    desired=validate(clone(use?legacy:appBridge.getInitial()));window.nnpLifestyle.ensure(desired);
    if(!desired.profile.name)desired.profile.name=next.displayName||'';
    if(!desired.profile.email)desired.profile.email=next.email||'';
    ready=true;dirty=true;cache();appBridge.setState(desired,{goHome:true,resumeAccount:next.uid});setStatus('Creating cloud workspace…');schedule();
  }
  unsub=sdk.onSnapshot(ref,{includeMetadataChanges:true},async snap=>{
    if(token!==epoch||!snap.exists()||snap.metadata.hasPendingWrites||snap.metadata.fromCache)return;
    const incoming=snap.data().revision;if(incoming===revision||busy)return;
    if(dirty){conflict=true;setStatus('Sync conflict','Cloud changed while this device has unsynced work.');return}
    if(!appBridge.canRefresh()){remotePending=true;setStatus('Cloud update available','Open Profile to load the new cloud copy or keep this device.');return}
    try{const nextRemote=await readCloud();if(token!==epoch||!nextRemote.state||nextRemote.revision<=revision)return;
      if(dirty||busy||!appBridge.canRefresh()){
        remotePending=true;
        setStatus('Cloud update available','Finish editing before loading the new cloud copy.');
        return
      }
      adopt(nextRemote)}catch(e){setStatus('Sync paused',friendly(e))}
  },e=>setStatus('Sync listener failed',friendly(e)));
 }catch(e){
  if(token!==epoch)return;
  if(cached?.state){desired=validate(cached.state);window.nnpLifestyle.ensure(desired);base=cached.base;revision=cached.revision||0;dirty=!!cached.dirty;appBridge.setState(desired,{goHome:true,resumeAccount:next.uid});}
  else {desired=null;appBridge.setState(appBridge.getLegacy(),{goHome:true,resumeAccount:null});}
  setStatus('Cloud connection failed',friendly(e))
 }finally{if(token===epoch){initializing=false;render()}}
}
async function retry(){if(!user)return;if(!ready){await initializeUser(user);return}if(dirty){errorMsg='';await flush()}else if(!conflict&&!remotePending){try{const r=await readCloud();if(r.state)adopt(r)}catch(e){setStatus('Sync paused',friendly(e))}}}
function exportRecovery(){
 try{const raw=localStorage.getItem(cacheKey(user.uid)+':previous');if(!raw)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));a.download='my-work-space-recovery.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}catch(e){alert('Recovery copy could not be exported.')}
}
function preserve(){if(!desired||!user)return true;try{localStorage.setItem(cacheKey(user.uid)+':previous',JSON.stringify(desired));return true}catch(e){alert('Device storage is full. Export a backup before replacing your data.');return false}}
async function loadCloud(){if(!confirm('Use the cloud copy? Your current device copy will be saved as a recovery backup.')||!preserve())return;try{const r=await readCloud();if(!r.state)throw Error('No cloud copy found.');adopt(r,true)}catch(e){setStatus('Sync paused',friendly(e))}}
async function keepDevice(){if(!confirm('Replace the cloud workspace with this device’s current copy? This includes its projects and profile.'))return;try{const r=await readCloud();base=r.state;revision=r.revision;ready=true;dirty=true;conflict=false;remotePending=false;cache();await flush()}catch(e){setStatus('Sync paused',friendly(e))}}
// Google Identity Services obtains a Google ID token. Firebase verifies it and
// signs in the original Google provider account; Firestore paths are unchanged.
function loadGoogleLibrary(){
 if(window.google?.accounts?.id)return Promise.resolve(window.google.accounts.id);
 if(!googleLibrary){
  googleLibrary=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src='https://accounts.google.com/gsi/client';
   script.async=true;
   script.onload=()=>window.google?.accounts?.id?resolve(window.google.accounts.id):reject(new Error('Google Sign-In library unavailable.'));
   script.onerror=()=>reject(new Error('Could not load Google Sign-In.'));
   document.head.append(script);
  }).catch(e=>{googleLibrary=null;throw e});
 }
 return googleLibrary;
}
async function acceptGoogleCredential(response){
 if(initializing||!sdk||user||typeof response?.credential!=='string')return;
 initializing=true;setStatus('Signing in securely…');
 try{
   const credential=sdk.GoogleAuthProvider.credential(response.credential);
   await sdk.signInWithCredential(auth,credential);
 }catch(e){
   initializing=false;
   setStatus('Google sign-in failed',friendly(e)+(e?.code?' ('+e.code+')':''));
 }finally{if(!user){initializing=false;render()}}
}
async function mountGoogleButton(actions){
 const container=document.createElement('div');
 container.style.maxWidth='100%';
 actions.append(container);
 if(!/^[0-9]+-[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(GOOGLE_WEB_CLIENT_ID)){
   container.textContent='Google browser sign-in needs the public OAuth web client ID.';
   return;
 }
 container.textContent='Loading Google sign-in…';
 try{
  const gis=await loadGoogleLibrary();
  if(!container.isConnected||user||initializing)return;
  if(!googleInitialized){
   gis.initialize({client_id:GOOGLE_WEB_CLIENT_ID,callback:acceptGoogleCredential,use_fedcm_for_button:true,button_auto_select:false,auto_select:false,ux_mode:'popup'});
   googleInitialized=true;
  }
  container.replaceChildren();
  gis.renderButton(container,{type:'standard',theme:'outline',size:'large',text:'signin_with',shape:'pill',width:220});
 }catch(e){
  if(container.isConnected)container.textContent='Browser sign-in could not load. Check your connection and browser settings.';
 }
}

async function connectPopup(){
 if(initializing||!sdk)return;
 if(window.self!==window.top){setStatus('Open the app directly','Google sign-in needs a regular browser tab.');return}
 initializing=true;setStatus('Opening Google sign-in…');
 try{await sdk.signInWithPopup(auth,new sdk.GoogleAuthProvider())}
 catch(e){initializing=false;setStatus('Google sign-in failed',friendly(e)+(e?.code?' ('+e.code+')':''))}
 finally{if(!user){initializing=false;render()}}
}

async function disconnect(){if(!user)return;if(busy){alert('Wait for the current sync to finish, then try again.');return}if(dirty&&!conflict&&!remotePending)await flush();if(dirty&&!confirm('There are unsynced changes kept on this device. Disconnect Google anyway?'))return;if(!dirty&&!confirm('Disconnect Google? Your cloud data will remain saved.'))return;try{await sdk.signOut(auth)}catch(e){setStatus('Disconnect failed',friendly(e))}}
async function initialize(){if(initializing||sdk)return;initializing=true;setStatus('Loading Firebase…');try{
 const [a,b,c]=await Promise.all(['firebase-app.js','firebase-auth.js','firebase-firestore.js'].map(x=>import(rootUrl+x)));
 sdk={...a,...b,...c};const f=sdk.initializeApp(config);auth=sdk.getAuth(f);firestore=sdk.getFirestore(f);
 initializing=false;
 sdk.onAuthStateChanged(auth,async next=>{await initializeUser(next)},e=>setStatus('Authentication failed',friendly(e)+(e?.code?' ('+e.code+')':'')));
 }catch(e){sdk=null;initializing=false;setStatus('Firebase unavailable','Firebase could not initialize. '+(e?.code||e?.name||'Network error')+'. Your local workspace is still available.')}
}
window.nnpSync={save,render,isConnected:()=>!!user,account:()=>user?.uid||null,isReady:()=>!!user&&ready&&!initializing&&!conflict&&!remotePending,signOut:disconnect,async flushNow(){const token=epoch;if(!this.isReady()||busy)return false;if(dirty)await flush();return token===epoch&&this.isReady()&&!dirty&&!busy}};
initialize();
window.addEventListener('online',()=>{practiceCloud.retry();if(user&&ready&&dirty&&!conflict&&!remotePending)retry()});
