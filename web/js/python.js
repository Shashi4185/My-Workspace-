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
 return {run};
})();
