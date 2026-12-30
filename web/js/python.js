// The interpreter runs in a disposable worker inside an opaque-origin sandbox.
// No workspace state, credentials or reference solutions go into the runner.
const pythonRunner=(()=>{
 let source;
 function workerMain(){
  self.onmessage=async({data:{code,cases,preview}})=>{
   let output='';
   let truncated=false;
   try{
    Sk.configure({__future__:Sk.python3,execLimit:1800,output:text=>{if(output.length+text.length>32000)truncated=true;output+=String(text).slice(0,32000-output.length)},read:name=>{
     const file=Sk.builtinFiles.files[name];
     if(typeof file!=='string')throw Error('Module unavailable');
     return file
    }});
    if(preview==='practice'){
     await Sk.misceval.asyncToPromise(()=>Sk.importMainWithBody('<practice>',false,code,true));
     self.postMessage({output,truncated});return
    }
    if(preview){
     Sk.builtins.x=Sk.ffi.remapToPy(cases[0]);
     if(preview==='sets'||preview==='subset'){
      Sk.builtins.a=new Sk.builtin.set(Sk.ffi.remapToPy(cases[0][0]));
      Sk.builtins.b=new Sk.builtin.set(Sk.ffi.remapToPy(cases[0][1]));
     }
     const line=code.trim();
     if(!line.includes('\n')&&!/^(print\s*\(|import |from |def |class |assert |raise |del |#)/.test(line)&&!/[;#]|(^|[^=!<>])=(?!=)/.test(line))code='print('+line+')';
     const script=await Sk.misceval.asyncToPromise(()=>Sk.importMainWithBody('<answer>',false,code,true));
     if(!output&&script.$d.result!==undefined)output=Sk.misceval.objectRepr(script.$d.result);
     self.postMessage({output,truncated});return
    }
    const mod=await Sk.misceval.asyncToPromise(()=>Sk.importMainWithBody('<answer>',false,code,true));
    if(!mod.$d.solve)throw Error('Define a function called solve(x).');
    const values=[];
    for(const input of cases){
     const value=await Sk.misceval.asyncToPromise(()=>Sk.misceval.callsimOrSuspend(mod.$d.solve,Sk.ffi.remapToPy(input)));
     values.push(Sk.ffi.remapToJs(value))
    }
    self.postMessage({values:JSON.parse(JSON.stringify(values)),output})
   }catch(e){self.postMessage({error:String(e).slice(0,240),output})}
  }
 }
 async function run(code,cases,preview=false){
  source??=Promise.all(['skulpt.min.js','skulpt-stdlib.js'].map(async file=>{
   const r=await fetch('./vendor/skulpt/'+file,{signal:AbortSignal.timeout(15000)});
   if(!r.ok)throw Error();return r.text()
  })).then(parts=>parts.join('\n;\n')+'\n;('+workerMain.toString()+')();');
  let js;
  try{js=await source}catch{source=null;throw Error('Python could not load. Check your connection and try again.')}
  return new Promise((resolve,reject)=>{
   const frame=document.createElement('iframe');
   frame.hidden=true;frame.setAttribute('sandbox','allow-scripts');
   const channel=new MessageChannel();
   let timer;
   function finish(value,error){
    clearTimeout(timer);channel.port1.close();frame.remove();
    if(error)reject(Error(error));else resolve(value)
   }
   channel.port1.onmessage=({data})=>{
    if(data.failed)return finish(null,'Python could not start. Retry in your browser.');
    if(preview)return finish(data);
    if(data.error)return finish({ok:false,message:data.error,output:data.output});
    const ok=Array.isArray(data.values)&&data.values.length===cases.length&&cases.every(([,v],i)=>JSON.stringify(data.values[i])===JSON.stringify(v));
    finish({ok,values:data.values,output:data.output,message:ok?'All checks passed.':'Some checks failed. Compare the outputs below.'})
   };
   frame.srcdoc=`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; worker-src blob:; connect-src 'none'"><script>
   addEventListener('message',function(e){
    const port=e.ports[0];
    try{
     const w=new Worker(URL.createObjectURL(new Blob([e.data.js],{type:'text/javascript'})));
     w.onerror=()=>{w.terminate();port.postMessage({failed:true})};
     w.onmessage=m=>{w.terminate();port.postMessage(m.data)};
     w.postMessage(e.data.payload);
    }catch{port.postMessage({failed:true})}
   },{once:true})<\/script>`;
   frame.onload=()=>frame.contentWindow.postMessage({js,payload:{code,preview,cases:cases.map(c=>c[0])}},'*',[channel.port2]);
   timer=setTimeout(()=>finish(null,'Python timed out. Check for an infinite loop and retry.'),6500);
   document.body.append(frame)
  })
 }
 function editor(page,input){
   const gutter=page.querySelector('[data-lines]'),mirror=page.querySelector('[data-highlight]');
   function paint(){
    const code=input.value;
    gutter.textContent=code.split('\n').map((_,n)=>n+1).join('\n');
    const parts=code.split(/(#[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b\d+(?:\.\d+)?\b|[()[\]{}]|\b[a-zA-Z_]\w*\b)/g);
    mirror.innerHTML=parts.map((word,n)=>{
     if(n%2===0)return escapeHTML(word);
     const kind=/^#/.test(word)?'comment':/^["']/.test(word)?'string':/^\d/.test(word)?'number':/^[()[\]{}]/.test(word)?'bracket':/^(def|return|if|else|elif|for|in|while|import|from|class|and|or|not|True|False|None)$/.test(word)?'keyword':/^\s*\(/.test((parts[n+1]||'')+(parts[n+2]||''))?'call':'name';
     return '<span class="py-'+kind+'">'+escapeHTML(word)+'</span>'
    }).join('')+'\n';
    input.onscroll()
   }
   input.onscroll=()=>{mirror.scrollTop=gutter.scrollTop=input.scrollTop;mirror.scrollLeft=input.scrollLeft};
   paint();
   return paint
 }
 return {run,editor};
})();

// Practice files sync independently of project scores and progress.
// Revisions let simultaneous edits survive as separate copies.
const practiceCloud=(()=>{
 let session=null;
 const key=uid=>'nnp-python-files-v2:'+uid;
 function unique(files,name){
  const used=new Set(files.map(f=>f.name.toLowerCase()));
  let choice=name;
  for(let i=2;used.has(choice.toLowerCase());i++)choice=name.replace(/\.py$/i,'')+' ('+i+').py';
  return choice
 }
 function merge(local,remote){
  const files=remote.map(f=>({...f})),localOrder=[];
  for(const item of local){
   let match=files.find(f=>f.id===item.id);
   if(!match&&item.starter&&files.length){localOrder.push(files[0]);continue}
   if(!match||match.name!==item.name||match.code!==item.code){
    if(!match||item.pending){
     if(match&&item.rev===match.rev){
      match.name=unique(files.filter(f=>f!==match),item.name);
      match.code=item.code;match.rev++;
     }else{
      const same=files.find(f=>f.name===item.name&&f.code===item.code);
      if(same)match=same;
      else{
       const id=match?crypto.randomUUID():item.id;
       match={id,name:unique(files,item.name),code:item.code,rev:1};
       files.push(match);
      }
     }
    }
   }
   localOrder.push(match);
  }
  return {files,localOrder}
 }
 function notify(s,message){
  if(s!==session)return;
  s.message=message;
  if(s.view?.pad.isConnected)s.view.show(message);
 }
 function queue(uid,delay=700){
  const s=session;
  if(!s||s.uid!==uid)return;
  if(s.busy){s.again=true;return}
  clearTimeout(s.timer);
  notify(s,'Syncing practice files…');
  s.timer=setTimeout(()=>sync(s),delay)
 }
 async function sync(s){
  if(s!==session||s.busy)return;
  s.busy=true;
  try{
   const storageKey=key(s.uid),before=localStorage.getItem(storageKey);
   const old=localStorage.getItem('nnp-python-practice-v1:'+s.uid);
   const state=before?JSON.parse(before):{active:0,files:old===null?[]:[{name:'practice.py',code:old}]};
   const local=state.files.map(f=>f.id?f:{...f,id:crypto.randomUUID(),pending:true});
   const merged=await s.sdk.runTransaction(s.db,async tx=>{
    const snap=await tx.get(s.ref);
    if(s!==session)throw Error('Account changed');
    const prior=snap.exists()?snap.data().files:[];
    if(!Array.isArray(prior)||!prior.every(f=>typeof f.id==='string'&&typeof f.code==='string'&&typeof f.name==='string'&&Number.isInteger(f.rev)))throw Error('Invalid cloud files');
    const out=merge(local,prior);
    const folders=snap.exists()?snap.data().folders||[]:[];
    out.folders=[...new Set([...folders,...(state.folders||[])])];
    if(out.folders.length!==folders.length||JSON.stringify(out.files)!==JSON.stringify(prior)){
     const payload={files:out.files,folders:out.folders};
     if(new TextEncoder().encode(JSON.stringify(payload)).length>850000)throw Error('size');
     tx.set(s.ref,payload)
    }
    return out
   });
   if(s!==session)return;
   if(merged.files.length){
    const now=localStorage.getItem(storageKey);
    let next;
    if(before===now){
     const active=Math.max(0,merged.files.indexOf(merged.localOrder[state.active]));
     next={active,files:merged.files,folders:merged.folders}
    }else{
     // Rebase keystrokes typed while this transaction was in flight.
     next=JSON.parse(now);
     next.files=next.files.map(f=>{
      const i=local.findIndex(item=>item.id===f.id);
      if(i<0)return f;
      const sent=local[i],ack=merged.localOrder[i];
      if(!sent.pending&&sent.rev!==ack.rev)return f;
      return {...f,id:ack.id,rev:ack.rev,pending:f.name!==sent.name||f.code!==sent.code}
     });
     s.again=true
    }
    const raw=JSON.stringify(next);
    if(raw!==now){
     localStorage.setItem(storageKey,raw);
     if(s.view?.pad.isConnected)s.view.accept(now,raw,next)
    }
   }
   notify(s,s.again?'Syncing practice files…':'Practice files synced to your account')
  }catch(e){
   notify(s,e.message==='size'?'Practice sync paused · file collection exceeds 850 KB. Download a backup.':'Practice sync paused · check your connection and try Sync files.')
  }finally{
   s.busy=false;
   if(session===s&&s.again){s.again=false;queue(s.uid)}
  }
 }
 function connect(sdk,db,uid){
  window.practiceFolder?.connect(uid);
  if(session){session.stop?.();clearTimeout(session.timer)}
  session=null;
  if(!uid)return;
  const ref=sdk.doc(db,'users',uid,'nenu_na_piccha','practiceFiles');
  const s=session={uid,ref,sdk,db,message:'Connecting practice files…'};
  s.stop=sdk.onSnapshot(ref,snap=>{
   if(session===s&&!snap.metadata.hasPendingWrites&&!snap.metadata.fromCache)queue(uid,100)
  },()=>notify(s,'Practice sync paused · check account access.'));
  queue(uid,50)
 }
 function watch(uid,view){
  if(session?.uid===uid){
   session.view=view;view.show(session.message);queue(uid,100)
  }else view.show(uid==='local'?'Device only · connect Google for account sync.':'Waiting for account sync…')
 }
 function applyFolder(uid,update){
  const s=session;
  if(!s||s.uid!==uid)throw Error('Sign in again to sync.');
  const before=localStorage.getItem(key(uid));
  if(!before)throw Error('Waiting for account files.');
  const state=JSON.parse(before);
  update(state);
  const raw=JSON.stringify(state);
  if(new TextEncoder().encode(raw).length>850000)throw Error('Folder sync paused. Practice exceeds 850 KB.');
  if(raw===before)return;
  localStorage.setItem(key(uid),raw);
  if(s.view?.pad.isConnected)s.view.accept(before,raw,state);
  queue(uid,0)
 }
 return {connect,queue,watch,merge,unique,applyFolder,retry(){if(session)queue(session.uid,0)}}
})();

const pythonPractice=(()=>{
 // Textareas expose LF even when a file was written with Windows CRLF.
 const editorText=code=>code.replace(/\r\n?/g,'\n');
 function section(p){
  if(p.id!=='career')return '';
  return `<div id="pythonWorkspace"><section class="section card practice-pad"><details id="practicePad">
   <summary><strong>Practice</strong> <span>Python editor &amp; terminal</span></summary>
   <p class="muted">Run your own Python code here. Your tests and accuracy stay unchanged.</p>
   <div class="actions"><button type="button" class="secondary" data-practice-new>＋ New file</button><button type="button" class="secondary" data-browse>Open file</button></div>
   <div>
   <div class="py-workbench">
    <div class="py-bar"><span data-filename></span><button type="button" data-execute>▷ Run Python</button></div>
    <div class="py-edit"><pre data-lines aria-hidden="true"></pre><pre data-highlight aria-hidden="true"></pre>
    <textarea aria-label="Practice Python code" wrap="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="# Write Python here"></textarea></div>
    <div class="py-bar"><span>Terminal</span><button type="button" data-clear-output>Clear output</button></div>
    <pre class="python-console" data-terminal aria-live="polite"></pre>
   </div></div>
   <div class="actions"><button class="primary" type="button" data-save-file>Save</button>
   <button class="secondary" type="button" data-rename-file>Rename</button>
   <button class="secondary" type="button" data-download-file>Download .py</button>
   <button class="secondary" type="button" data-reset-pad>Clear code</button></div>
   <small data-save aria-live="polite"></small>
   <p role="status"></p>
  </details></section>
  <section class="section card practice-pad"><details id="filesPad"><summary><strong>Files</strong> <span>Python folders &amp; saved files</span></summary>
   <div class="actions">
    <button type="button" class="secondary" data-import>Import .py files</button>
    <input type="file" accept=".py" multiple hidden data-picker>
    <button type="button" class="secondary" data-folder-button>Import folder</button>
    <input type="file" webkitdirectory multiple hidden data-folder>
    <button type="button" class="secondary" data-local-import hidden>Copy signed-out files</button>
    <button type="button" class="secondary" data-sync-files hidden>Sync files</button>
   </div>
   <small data-cloud aria-live="polite"></small>
   <p class="hint">Choose files to copy into Practice. Signed-in files sync with your Google account. Link a folder for automatic laptop updates. Leave passwords and API keys out of your code.</p>
<div class="actions"><button class="secondary" type="button" data-link-folder>Link laptop folder</button><button class="secondary" type="button" data-two-way hidden>Enable two-way sync</button><button class="secondary" type="button" data-unlink-folder hidden>Unlink</button></div><p class="hint" data-link-state></p>
   <aside class="practice-files">
    <button type="button" class="secondary" data-new-file>＋ New file</button>
    <button type="button" class="secondary" data-new-folder>＋ New folder</button>
    <div role="group" aria-label="Saved Python files" data-files></div>
   </aside>
<p data-file-status role="status"></p></details></section></div>`
 }
 function bind(p){
  if(p.id!=='career')return;
  const pad=document.querySelector('#practicePad'),browser=document.querySelector('#filesPad'),root=document.querySelector('#pythonWorkspace');
  if(!pad)return;
  pad.ontoggle=browser.ontoggle=()=>{
   if(!pad.open&&!browser.open)return;
   pad.ontoggle=browser.ontoggle=null;
   const el=s=>root.querySelector(s),input=el('textarea'),terminal=el('[data-terminal]'),run=el('[data-execute]'),status=el('[role=status]');
   const reveal=()=>{pad.open=true;pad.scrollIntoView({block:'start'});input.focus()};
   el('[data-browse]').onclick=()=>{browser.open=true;browser.scrollIntoView({block:'start'})};
   el('[data-practice-new]').onclick=()=>nameFile(false);
   const account=window.nnpSync?.account?.()||'local';
   const key='nnp-python-files-v2:'+account,saved=el('[data-save]'),list=el('[data-files]');
   let raw=null,workspace,revision=0;
   try{
    raw=localStorage.getItem(key);
    const oldDraft=localStorage.getItem('nnp-python-practice-v1:'+account);
    workspace=raw===null?{active:0,files:[{name:'practice.py',starter:oldDraft===null,code:oldDraft??'print("Hello, Python!")'}]}:JSON.parse(raw);
    if(!Number.isInteger(workspace.active)||!Array.isArray(workspace.files)||!workspace.files[workspace.active]||
       !workspace.files.every(f=>typeof f.name==='string'&&typeof f.code==='string'))throw Error();
   }catch{
    saved.textContent='Could not load your files. Check browser storage and reopen Practice.';
    pad.querySelectorAll('button,textarea').forEach(node=>node.disabled=true);
    return
   }
   function persist(next){
    try{
     if((window.nnpSync?.account?.()||'local')!==account){saved.textContent='Account changed. Reopen Practice.';return false}
     if(localStorage.getItem(key)!==raw){
      saved.textContent='Files changed in another window. Download your edits before reopening Practice.';
      return false
     }
     if(account!=='local')for(const file of next.files){
      if(!file.id){file.id=crypto.randomUUID();file.pending=true}
     }
     const encoded=JSON.stringify(next);
     localStorage.setItem(key,encoded);
     raw=encoded;workspace=next;
     if(account!=='local')practiceCloud.queue(account);
     saved.textContent='Saved on this device · Ctrl / ⌘ + S to save · Ctrl / ⌘ + Enter to run';
     return true
    }catch{
     saved.textContent='Could not save. Download your code before leaving.';
     return false
    }
   }
   const current=()=>workspace.files[workspace.active];
   input.value=current().code;
   const paint=pythonRunner.editor(pad,input);
   const leaf=path=>path.split('/').pop();
   const expanded=new Set();
   function renderFiles(){
    el('[data-filename]').textContent=current().name;
    const root={dirs:new Map(),items:[],count:0};
    function folderAt(parts,increment){
     let node=root;
     for(const part of parts){
      if(!node.dirs.has(part))node.dirs.set(part,{dirs:new Map(),items:[],count:0});
      node=node.dirs.get(part);node.count+=increment;
     }
     return node
    }
    for(const path of workspace.folders||[])folderAt(path.split('/'),0);
    workspace.files.forEach((f,i)=>folderAt(f.name.split('/').slice(0,-1),1).items.push(i));
    function tree(node,prefix){
     const folders=[...node.dirs].sort(([a],[b])=>a.localeCompare(b)).map(([name,child])=>{
      const path=prefix+name+'/';
      return `<details data-path="${escapeHTML(path)}" ${expanded.has(path)||current().name.startsWith(path)?'open':''}><summary>${escapeHTML(name)} <small>${child.count}</small></summary>${tree(child,path)||'<small>Empty folder</small>'}</details>`
     });
     const buttons=node.items.map(i=>`<button type="button" data-file="${i}" aria-current="${i===workspace.active}">${escapeHTML(leaf(workspace.files[i].name))}</button>`);
     return folders.concat(buttons).join('')
    }
    list.innerHTML=tree(root,'');
    list.querySelectorAll('[data-path]').forEach(d=>d.ontoggle=()=>d.open?expanded.add(d.dataset.path):expanded.delete(d.dataset.path));
   }
   function saveFile(){
    if(current().code!==input.value){delete current().starter;if(account!=='local')current().pending=true}
    current().code=input.value;
    return persist(workspace)
   }
   function openFile(next){
    if(!persist(next))return;
    revision++;input.value=current().code;input.scrollTop=input.scrollLeft=0;
    terminal.textContent=status.textContent='';renderFiles();paint();reveal()
   }
   function nameFile(rename){
    const status=browser.open&&!rename?el("[data-file-status]"):el("[role=status]");
    const answer=prompt(rename?'Rename Python file':'New Python file name or folder/name',rename?leaf(current().name):'');
    if(answer===null)return;
    const base=answer.trim().replace(/\.py$/i,'').trim();
    if(!validPath(base)||(rename&&base.includes('/'))){
     status.textContent='Choose a valid file name.';return
    }
    const name=(rename?current().name.slice(0,current().name.lastIndexOf('/')+1):'')+base+'.py';
    if(workspace.files.some((f,i)=>(!rename||i!==workspace.active)&&f.name.toLowerCase()===name.toLowerCase())){
     status.textContent='A file with that name already exists.';return
    }
    current().code=input.value;
    const files=workspace.files.slice();
    if(rename){
     files[workspace.active]={...current(),name,code:input.value,starter:false,pending:true};
     if(persist({...workspace,files})){renderFiles();status.textContent=''}
    }else openFile({...workspace,active:files.length,files:[...files,{name,code:''}]})
   }
   function validPath(path){
    return path.length<=1024&&path.split('/').every(part=>part.trim()&&!/^\.+$/.test(part)&&!/[\\:*?"<>|\x00-\x1f]/.test(part))
   }
   el('[data-new-folder]').onclick=()=>{
    const status=el('[data-file-status]');
    const path=prompt('New folder name or path')?.trim();
    if(!path)return;
    if(!validPath(path)){status.textContent='Choose a valid folder name.';return}
    if(persist({...workspace,folders:[...new Set([...(workspace.folders||[]),path])]})){
     renderFiles();status.textContent='Folder saved.'
    }
   };
   persist(workspace);renderFiles();
   practiceCloud.watch(account,{pad,show:msg=>el('[data-cloud]').textContent=msg,
    accept(before,after,next){
     if(before!==raw||input.value!==editorText(current().code)){
      saved.textContent='Another window updated your files. Download unsaved edits before reopening Practice.';return
     }
     const previous=current();
     workspace=next;raw=after;
     if(current().code!==previous.code||current().id!==previous.id){
      revision++;input.value=current().code;terminal.textContent='';paint();
     }
     renderFiles()
    }
   });
   window.practiceFolder?.bind(root,account);
   const sync=el('[data-sync-files]'),local=el('[data-local-import]'),picker=el('[data-picker]');
   sync.hidden=account==='local';
   sync.onclick=()=>practiceCloud.queue(account,0);
   function addFiles(incoming){
    const status=el("[data-file-status]");
    if(!pad.isConnected||(window.nnpSync?.account?.()||'local')!==account)return;
    const files=workspace.files.slice(),start=files.length;
    let moved=0;
    for(const file of incoming){
     if(typeof file.code!=='string'||!/^.+\.py$/i.test(file.name))continue;
     const code=editorText(file.code);
     if(!validPath(file.name))continue;
     if(file.name.includes('/')){
      if(files.some(f=>f.name===file.name))continue;
      const index=files.findIndex(f=>f.name===leaf(file.name)&&editorText(f.code)===code);
      if(index>=0){
       files[index]={...files[index],name:file.name,pending:true};
       moved++;continue
      }
     }
     if(files.some(f=>f.name===file.name&&editorText(f.code)===code))continue;
     files.push({name:practiceCloud.unique(files,file.name),code})
    }
    if(files.length===start&&!moved){status.textContent='No new Python files to import.';return}
    if(account!=='local'&&new TextEncoder().encode(JSON.stringify(files)).length+files.length*100>850000){
     status.textContent='This selection exceeds the 850 KB account limit. Choose fewer files.';return
    }
    openFile({...workspace,active:files.length>start?start:workspace.active,files});
    if(workspace.files===files)status.textContent='Organized '+moved+' existing files · Imported '+(files.length-start)+' new files.'
   }
   el('[data-import]').onclick=()=>picker.click();
   const folder=el('[data-folder]');
   el('[data-folder-button]').onclick=()=>folder.click();
   picker.onchange=folder.onchange=async function(){
    const status=el('[data-file-status]');
    const selected=Array.from(this.files).filter(f=>/\.py$/i.test(f.name));this.value='';
    if(selected.reduce((sum,f)=>sum+f.size,0)>850000){status.textContent='Choose less than 850 KB at once.';return}
    try{addFiles(await Promise.all(selected.map(async f=>({name:f.webkitRelativePath?.split('/').slice(1).join('/')||f.name,code:await f.text()}))))}
    catch{status.textContent='Could not read the selected files. Please try again.'}
   };
   if(account!=='local'){
    try{
     const guest=JSON.parse(localStorage.getItem('nnp-python-files-v2:local')||'null');
     const draft=localStorage.getItem('nnp-python-practice-v1:local');
     const files=guest?.files||(draft===null?[]:[{name:'practice.py',code:draft}]);
     local.hidden=!files.length;
     local.onclick=()=>{if(confirm('Copy these device files to your signed-in account?\n'+files.map(f=>f.name).join('\n')))addFiles(files)}
    }catch{local.hidden=true}
   }
   list.onclick=e=>{
    const button=e.target.closest('[data-file]');
    if(!button)return;
    const active=Number(button.dataset.file);
    if(active===workspace.active)return reveal();
    if(!workspace.files[active])return;
    current().code=input.value;openFile({...workspace,active})
   };
   el('[data-new-file]').onclick=()=>nameFile(false);
   el('[data-rename-file]').onclick=()=>nameFile(true);
   el('[data-save-file]').onclick=()=>{if(saveFile())status.textContent=current().name+' saved.'};
   el('[data-download-file]').onclick=()=>{
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([input.value],{type:'text/plain;charset=utf-8'}));
    link.download=leaf(current().name);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
   };
   input.oninput=()=>{paint();saveFile()};
   input.onkeydown=e=>{
    if(e.key.toLowerCase()==='s'&&(e.ctrlKey||e.metaKey)){e.preventDefault();saveFile();return}
    if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();run.click();return}
    if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();input.setRangeText('    ',input.selectionStart,input.selectionEnd,'end');input.oninput()}
    if(e.key==='Enter'&&!e.shiftKey&&!e.altKey){
     const line=input.value.slice(0,input.selectionStart).split('\n').pop();
     const indent=line.match(/^\s*/)[0]+(line.trimEnd().endsWith(':')?'    ':'');
     if(indent){e.preventDefault();input.setRangeText('\n'+indent,input.selectionStart,input.selectionEnd,'end');input.oninput()}
    }
   };
   el('[data-clear-output]').onclick=()=>{terminal.textContent='';status.textContent=''};
   el('[data-reset-pad]').onclick=()=>{
    if(input.value&&!confirm('Clear all code in '+current().name+'?'))return;
    input.value='';input.oninput();input.focus()
   };
   run.onclick=async()=>{
    const code=input.value,started=revision;
    if(!code.trim()){input.focus();status.textContent='Write some Python to run.';return}
    run.disabled=true;terminal.textContent='';status.textContent='Running Python…';
    try{
     const data=await pythonRunner.run(code,[],'practice');
     if(started!==revision)return;
     const out=data.output||'';
     terminal.textContent=out+(data.error?(out&&!out.endsWith('\n')?'\n':'')+data.error:'');
     terminal.scrollTop=terminal.scrollHeight;
     status.textContent=data.error?'Python stopped with an error.':data.truncated?'Output truncated at 32,000 characters.':out?'Finished':'Finished without output. Use print() to display a value.'
    }catch(error){if(started===revision)status.textContent=error.message}
    finally{run.disabled=false}
   };
  }
 }
 return {section,bind}
})();
