// A separate private document keeps navigation out of project revision conflicts.
window.sectionSync=(()=>{
 let session,scrollTimer;
 function connect(sdk,db,uid){
  clearTimeout(scrollTimer);
  session=null;
  if(!uid)return;
  const ref=sdk.doc(db,'users',uid,'nenu_na_piccha','lastSection');
  const s=session={uid,sdk,ref,epoch:0,active:false};
  return read(s,true)
 }
 async function read(s,initial=false){
  const epoch=s.epoch;
  try{
   const snap=await s.sdk.getDocFromServer(s.ref);
   if(session!==s||s.epoch!==epoch||!snap.exists())return;
   const record=snap.data();
   if(!record.token||record.token===s.token||typeof record.location!=='string'||record.location.length>24000)return;
   const location=JSON.parse(record.location);
   if(typeof location?.page!=='string')return;
   if(initial)s.initial=location;
   else if(document.hidden||!window.nnpApp.resumeRemote(s.uid,location))return;
   s.changed=false;
   s.token=record.token;
   s.last=record.location
  }catch{/* Local resume is available even if the network is unavailable. */}
 }
 function start(uid){
  const s=session;
  if(!s||s.uid!==uid)return;
  s.active=true;
  const saved=s.initial;
  s.initial=null;
  return saved
 }
 function send(){
  const s=session;
  if(!s?.active||!s.changed)return;
  s.changed=false;
  const location=window.nnpApp.sectionForSync(s.uid);
  if(!location||location===s.last||location.length>24000)return;
  const token=crypto.randomUUID();
  s.token=token;s.last=location;
  s.sdk.setDoc(s.ref,{location,token,updatedAt:s.sdk.serverTimestamp()}).catch(()=>{
   if(session===s&&s.token===token){s.last=null;s.changed=true}
  })
 }
 function interact(event){
  const s=session;
  if(!s?.active||document.hidden)return;
  if(event.type==='keyup'&&event.key?.length===1)return;
  s.epoch++;s.changed=true;
  clearTimeout(scrollTimer);
  // Let event handlers finish switching panes before recording the destination.
  scrollTimer=setTimeout(send,['wheel','touchmove','input'].includes(event.type)?350:0)
 }
 for(const name of ['click','change','input','wheel','touchmove','keyup'])document.addEventListener(name,interact,true);
 function foreground(){
  const s=session;
  if(s?.active&&!document.hidden){
   if(s.changed)send();else read(s)
  }
 }
 document.addEventListener('visibilitychange',()=>document.hidden?send():foreground());
 window.addEventListener('pagehide',send);
 window.addEventListener('pageshow',e=>{if(e.persisted)foreground()});
 window.addEventListener('online',foreground);
 return {connect,start}
})();
