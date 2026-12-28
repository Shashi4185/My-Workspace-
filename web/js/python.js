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

const pythonPractice=(()=>{
 function section(p){
  if(p.id!=='career')return '';
  return `<section class="section card practice-pad"><details id="practicePad">
   <summary><strong>Practice</strong> <span>Python editor &amp; terminal</span></summary>
   <p class="muted">Run your own Python code here. Your tests and accuracy stay unchanged.</p>
   <div class="py-workbench">
    <div class="py-bar"><span>practice.py</span><button type="button" data-execute>▷ Run Python</button></div>
    <div class="py-edit"><pre data-lines aria-hidden="true"></pre><pre data-highlight aria-hidden="true"></pre>
    <textarea aria-label="Practice Python code" wrap="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="# Write Python here"></textarea></div>
    <div class="py-bar"><span>Terminal</span><button type="button" data-clear-output>Clear output</button></div>
    <pre class="python-console" data-terminal aria-live="polite"></pre>
   </div>
   <div class="actions"><small data-save>Draft saved on this device</small><small>Ctrl / ⌘ + Enter to run</small><button class="secondary" type="button" data-reset-pad>Clear code</button></div>
   <p role="status"></p>
  </details></section>`
 }
 function bind(p){
  if(p.id!=='career')return;
  const pad=document.querySelector('#practicePad');
  if(!pad)return;
  pad.ontoggle=()=>{
   if(!pad.open)return;
   pad.ontoggle=null;
   const el=s=>pad.querySelector(s),input=el('textarea'),terminal=el('[data-terminal]'),run=el('[data-execute]'),status=el('[role=status]');
   const key='nnp-python-practice-v1:'+(window.nnpSync?.account?.()||'local');
   try{input.value=localStorage.getItem(key)??'print("Hello, Python!")'}catch{el('[data-save]').textContent='Storage unavailable'}
   const paint=pythonRunner.editor(pad,input);
   input.oninput=()=>{
    paint();
    try{localStorage.setItem(key,input.value);el('[data-save]').textContent='Draft saved on this device'}
    catch{el('[data-save]').textContent='Unable to save draft'}
   };
   input.onkeydown=e=>{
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
    if(input.value&&!confirm('Clear your Python practice draft on this device?'))return;
    input.value='';input.oninput();input.focus()
   };
   run.onclick=async()=>{
    const code=input.value;
    if(!code.trim()){input.focus();status.textContent='Write some Python to run.';return}
    run.disabled=true;terminal.textContent='';status.textContent='Running Python…';
    try{
     const data=await pythonRunner.run(code,[],'practice');
     const out=data.output||'';
     terminal.textContent=out+(data.error?(out&&!out.endsWith('\n')?'\n':'')+data.error:'');
     terminal.scrollTop=terminal.scrollHeight;
     status.textContent=data.error?'Python stopped with an error.':data.truncated?'Output truncated at 32,000 characters.':out?'Finished':'Finished without output. Use print() to display a value.'
    }catch(error){status.textContent=error.message}
    finally{run.disabled=false}
   };
  }
 }
 return {section,bind}
})();
