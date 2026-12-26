const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync('web/js/install.js','utf8');
async function check(mode){
 const current='a'.repeat(40),version=mode==='same'?current:'b'.repeat(40);
 const nodes={},events={},field={value:'draft',defaultValue:''};
 let target,asked=false;
 const register=(name,fn)=>events[name]=fn;
 const document={documentElement:{dataset:{release:current}},getElementById:id=>nodes[id]??={addEventListener(){}},querySelector:()=>mode==='quiz',querySelectorAll:()=>[field],addEventListener:register};
 const window={addEventListener:register,nnpSync:{isConnected:()=>mode==='pending',flushNow:async()=>false}};
 const location={href:'https://example.org/app/'+(mode==='loop'?'?release='+version:''),replace:x=>target=x};
 vm.runInNewContext(source,{window,document,navigator:{},location,URL,AbortSignal,setInterval(){},confirm(){asked=true},fetch:async()=>({ok:true,json:async()=>({version}),text:async()=>mode==='stale'?'':'data-release="'+version+'"'})});
 if(mode==='draft')events.input({target:field});
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(asked,false);
 if(mode==='new')assert(target.includes('index.html?release='+version));
 else assert.equal(target,undefined,mode);
}
Promise.all(['new','same','quiz','draft','pending','loop','stale'].map(check)).then(()=>console.log('Automatic update checks passed'));
