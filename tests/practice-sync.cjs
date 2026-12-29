const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('web/js/python.js','utf8');
const server=new Map();
function device(){
 const storage=new Map(),key='nnp-python-files-v2:person';
 let timer,listener,offline=false;
 const api=vm.runInNewContext(source+';practiceCloud',{
  window:{},crypto:require('node:crypto'),TextEncoder,
  localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
  clearTimeout(){timer=null},setTimeout(fn){timer=fn;return 1}
 });
 const sdk={
  doc:(db,...parts)=>parts.join('/'),
  onSnapshot(ref,fn){listener=fn;return ()=>{listener=null}},
  runTransaction:async(db,fn)=>{
   if(offline)throw Error('offline');
   return fn({
    get:async ref=>({exists:()=>server.has(ref),data:()=>structuredClone(server.get(ref))}),
    set:(ref,value)=>server.set(ref,structuredClone(value))
   })
  }
 };
 return {
  connect:(id='person')=>api.connect(sdk,{},id),
  store:state=>storage.set(key,JSON.stringify(state)),
  read:()=>JSON.parse(storage.get(key)),
  edit(code){const data=this.read();Object.assign(data.files[0],{code,pending:true});this.store(data);api.queue('person')},
  refresh:()=>listener({metadata:{hasPendingWrites:false,fromCache:false}}),
  offline:value=>offline=value,
  flush:async()=>{const fn=timer;timer=null;await fn()}
 }
}
(async()=>{
 const a=device(),b=device();
 a.store({active:0,files:[{name:'example.py',code:'print(1)'}]});
 a.connect();await a.flush();
 b.connect();await b.flush();
 assert.equal(b.read().files[0].code,'print(1)');
 b.edit('print(2)');await b.flush();
 a.refresh();await a.flush();
 assert.equal(a.read().files[0].code,'print(2)');
 a.offline(true);a.edit('print(3)');await a.flush();
 assert(a.read().files[0].pending);
 b.edit('print(4)');await b.flush();
 a.offline(false);a.refresh();await a.flush();
 b.refresh();await b.flush();
 assert.deepEqual(b.read().files.map(f=>f.code),['print(4)','print(3)']);
 assert.equal(b.read().files[1].name,'example (2).py');
 const tree=b.read();
 tree.folders=['Empty'];
 Object.assign(tree.files[0],{name:'Lesson/example.py',pending:true});
 b.store(tree);b.refresh();await b.flush();a.refresh();await a.flush();
 assert.equal(a.read().files[0].name,'Lesson/example.py');
 assert.equal(a.read().files.length,2);
 assert.deepEqual(a.read().folders,['Empty']);
 b.connect('different');await b.flush();
 assert.deepEqual([...server.keys()],['users/person/nenu_na_piccha/practiceFiles']);
 console.log('Practice sync simulation passed: existing files, second device, offline conflicts and account isolation.');
})().catch(e=>{console.error(e);process.exitCode=1});

{
 const stub={addEventListener(){}};
 const api=vm.runInNewContext(source+';'+fs.readFileSync('web/js/folder-sync.js','utf8')+';window.practiceFolder',{window:stub,document:stub,crypto:require('node:crypto')});
 const library={files:[{id:'key',name:'A/practice.py',code:'old'}]};
 const snapshot=code=>({folders:['A'],files:[{name:'A/practice.py',code},{name:'A/new.py',code:'new'}]});
 let baseline=api.reconcile(library,snapshot('old'),[]);
 assert.equal(library.files.length,2);
 baseline=api.reconcile(library,snapshot('saved'),baseline);
 assert.equal(library.files[0].code,'saved');
 assert.equal(library.files[0].id,'key');
 library.files[0].code='app edit';
 baseline=api.reconcile(library,snapshot('saved'),baseline);
 assert.equal(library.files[0].code,'app edit');
 baseline=api.reconcile(library,snapshot('laptop edit'),baseline);
 assert.equal(library.files[0].code,'laptop edit');
 assert.equal(library.files[2].code,'app edit');
 api.reconcile(library,{folders:[],files:[]},baseline);
 assert.equal(library.files.length,3);
 console.log('Laptop additions, updates, preserved concurrent edits and non-destructive removals passed.');
}
