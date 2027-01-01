window.practiceFolder=(()=>{
 let session,view;
 function store(uid,value){
  return new Promise((resolve,reject)=>{
   const req=indexedDB.open('practice-folder-links',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('links');
   req.onerror=()=>reject(req.error);
   req.onsuccess=()=>{
    const db=req.result,tx=db.transaction('links',value===undefined?'readonly':'readwrite'),links=tx.objectStore('links');
    const op=value===undefined?links.get(uid):value===null?links.delete(uid):links.put(value,uid);
    tx.oncomplete=()=>{db.close();resolve(op.result)};
    tx.onabort=()=>{db.close();reject(tx.error)}
   }
  })
 }
 function render(){
  if(!view?.root.isConnected)return;
  const {root,account}=view,s=session?.uid===account?session:null;
  const button=root.querySelector('[data-link-folder]');
  button.disabled=!s||!window.showDirectoryPicker;
  button.textContent=s?.link?s.permission?'Allow folder access':'Change folder':'Link laptop folder';
  const toggle=root.querySelector('[data-two-way]');
  toggle.hidden=!s?.link;
  toggle.textContent=s?.link?.twoWay?'Stop writing to laptop':'Enable two-way sync';
  const unlink=root.querySelector('[data-unlink-folder]');
  unlink.hidden=!s?.link;
  if(s?.busy)button.disabled=true;
  toggle.disabled=unlink.disabled=!!s?.busy;
  root.querySelector('[data-link-state]').textContent=!window.showDirectoryPicker?'Link folders from desktop Chrome or Edge.':!s?'Connect Google to link this laptop.':s.message||'Choose a trusted folder. New and changed .py files in its subfolders sync to your account while this app is open. Laptop files are read only.'
 }
 async function collect(dir,output,prefix=''){
  for await(const entry of dir.values()){
   if(entry.name.startsWith('.')||['__pycache__','venv','node_modules'].includes(entry.name))continue;
   const name=prefix+entry.name;
   if(entry.kind==='directory'){
    output.folders.push(name);
    await collect(entry,output,name+'/')
   }else if(/\.py$/i.test(name)){
    const file=await entry.getFile();
    output.bytes+=file.size;
    if(output.bytes>850000)throw Error('Folder exceeds 850 KB. Choose a smaller folder.');
    const code=normalize(await file.text());
    output.files.push({name,code})
   }
  }
 }
 function reconcile(state,scan,baseline){
  const files=state.files,prior=new Map(baseline.map(f=>[f.name,f]));
  const records=[];
  state.folders=[...new Set([...(state.folders||[]),...scan.folders])];
  for(const {name,code} of scan.files){
   const old=prior.get(name);
   let file=files.find(f=>f.name===name);
   if(old&&old.code===code){records.push({...old});continue}
   if(file&&file.code.replace(/\r\n?/g,'\n')!==code){
    const previous=file.code.replace(/\r\n?/g,'\n');
    if(!old||previous!==old.code){
     const backup=practiceCloud.unique(files,name.slice(0,-3)+' (app copy).py');
     if(!files.some(f=>f.name.startsWith(backup.slice(0,-3))&&f.code===file.code))
      files.push({id:crypto.randomUUID(),name:backup,code:file.code,pending:true});
    }
    file.code=code;file.pending=true
   }else if(!file){
    files.push({id:crypto.randomUUID(),name,code,pending:true})
   }
   records.push({name,code})
  }
  return records
 }
 const normalize=code=>code.replace(/\r\n?/g,'\n');
 async function writeBack(dir,files,records,baseline,active){
  const disk=new Map(records.map(f=>[f.name,f]));
  const prior=new Map(baseline.map(f=>[f.name,f]));
  const names=new Set();
  let skipped=0;
  for(const {name,code,starter} of files){
   const old=disk.get(name),next=normalize(code);
   if(starter||old?.code===next)continue;
   const parts=name.split('/'),leaf=parts.pop();
   if(!/\.py$/i.test(leaf)||parts.concat(leaf).some(p=>!p||p.startsWith('.')||/[. ]$|[\\:*?"<>|\x00-\x1f]/.test(p)||['venv','node_modules','__pycache__'].includes(p))||
      names.has(name.toLowerCase())||records.some(f=>f.name!==name&&f.name.toLowerCase()===name.toLowerCase())){
    skipped++;continue
   }
   names.add(name.toLowerCase());
   // A removed laptop file stays removed until the app copy changes.
   if(!old&&prior.get(name)?.code===next){records.push(prior.get(name));continue}
   let parent=dir;
   for(const part of parts){
    if(!active())throw Error('Account changed.');
    parent=await parent.getDirectoryHandle(part,{create:true})
   }
   if(!active())throw Error('Account changed.');
   const handle=await parent.getFileHandle(leaf,{create:!old});
   const stream=await handle.createWritable({mode:'exclusive'});
   try{
    const original=await (await handle.getFile()).text();
    if(normalize(original)!==(old?.code??'')){
     await stream.abort();skipped++;continue
    }
    await stream.write(original.includes('\r\n')?next.replace(/\n/g,'\r\n'):next);
    if(!active()||await (await handle.getFile()).text()!==original){
     await stream.abort();skipped++;continue
    }
    await stream.close()
   }catch(e){await stream.abort().catch(()=>{});throw e}
   if(old)old.code=next;
   else records.push({name,code:next})
  }
  return skipped
 }
 async function scan(s){
  if(!s?.link||s.busy||s!==session)return;
  const link=s.link;
  s.busy=true;render();
  try{
   if(await link.dir.queryPermission({mode:link.twoWay?'readwrite':'read'})!=='granted'){
    s.permission=true;s.message='Allow folder access again to resume syncing '+link.dir.name+'.';return
   }
   s.permission=false;
   const data={files:[],folders:[],bytes:0};
   await collect(link.dir,data);
   if(s!==session||s.link!==link)return;
   let records,files;
   practiceCloud.applyFolder(s.uid,state=>{records=reconcile(state,data,link.baseline);files=state.files});
   const active=()=>s===session&&link===s.link;
   const skipped=link.twoWay?await writeBack(link.dir,files,records,link.baseline,active):0;
   if(!active())return;
   if(JSON.stringify(records)!==JSON.stringify(link.baseline)){
    await store(s.uid,{...link,baseline:records});
    link.baseline=records
   }
   s.message=link.dir.name+' · '+files.length+' Python files · Checked '+new Date().toLocaleTimeString()+
    (link.twoWay?'. Two-way sync. Deletions stay local.':'. Laptop → account only. Enable two-way sync to write all account Python files into this folder.')+
    ' Checks every 15 seconds while open and on return.'+(skipped?' Skipped '+skipped+' changed or unsupported paths.':'')
  }catch(e){s.message='Folder sync paused. '+e.message}
  finally{s.busy=false;render()}
 }
 async function connect(uid){
  clearInterval(session?.timer);
  session=null;render();
  if(!uid||!window.showDirectoryPicker)return;
  const s=session={uid};
  try{
   const link=await store(uid);
   if(session!==s)return;
   s.link=link;s.timer=setInterval(()=>scan(s),15000);
   if(link)await scan(s)
  }catch(e){s.message='Folder links unavailable. '+e.message}
  render()
 }
 function bind(root,account){
  view={root,account};render();
  root.querySelector('[data-two-way]').onclick=async()=>{
   const s=session;
   if(!s?.link||s.uid!==account||s.busy)return;
   const link=s.link,twoWay=!link.twoWay;
   s.busy=true;render();
   try{
    if(twoWay&&await link.dir.requestPermission({mode:'readwrite'})!=='granted'){
     s.message='Write access declined. Laptop → account only.';return
    }
    if(s!==session)return;
    const next={...link,twoWay};
    await store(account,next);s.link=next
   }catch(e){s.message=e.message;return}
   finally{s.busy=false;render()}
   await scan(s)
  };
  root.querySelector('[data-link-folder]').onclick=async()=>{
   const s=session;
   if(!s||s.uid!==account)return;
   try{
    if(s.permission&&s.link){
     await s.link.dir.requestPermission({mode:s.link.twoWay?'readwrite':'read'})
    }else{
     const dir=await window.showDirectoryPicker({mode:'read',id:'python-practice'});
     if(s!==session)return;
     const link={dir,baseline:[]};
     await store(account,link);s.link=link;
    }
    s.message='Checking folder…';render();await scan(s)
   }catch(e){if(e.name!=='AbortError'){s.message=e.message;render()}}
  };
  root.querySelector('[data-unlink-folder]').onclick=async()=>{
   const s=session;
   if(!s||s.uid!==account)return;
   try{await store(account,null);s.link=null;s.message='Unlinked. Your files are still available.'}
   catch(e){s.message=e.message}
   render()
  }
 }
 window.addEventListener('focus',()=>scan(session));
 window.addEventListener('online',()=>scan(session));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)scan(session)});
 return {connect,bind,reconcile,collect,writeBack,refresh:()=>scan(session)}
})();
