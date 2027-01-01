// Optional local integration test. Requires playwright-core and Chrome.
const fs=require('fs'),path=require('path'),assert=require('assert');
(async()=>{
 const browser=await require('playwright-core').chromium.launch({channel:'chrome',headless:true});
 try{
 const cloud=new Map();
 async function device(width){
 const context=await browser.newContext({viewport:{width,height:800}});
 await context.route('**/*',route=>{
 const url=new URL(route.request().url());
 const file=path.join('web',url.pathname==='/'?'index.html':url.pathname);
 return url.host==='localhost'&&fs.existsSync(file)&&(!file.includes('sync.js')||file.endsWith('section-sync.js'))?route.fulfill({path:file}):route.abort()
 });

 const p=await context.newPage();
 p.setDefaultTimeout(3500);
 await p.exposeFunction('readRecord',key=>cloud.get(key)||null);
 await p.exposeFunction('saveRecord',(key,value)=>cloud.set(key,value));
 await p.goto('http://localhost/');
 await p.evaluate(()=>{
  window.signIn=async uid=>{
   const sdk={
    doc:(_, ...path)=>path.join('/'),
    getDocFromServer:async key=>{
     const record=await readRecord(key);
     return {exists:()=>!!record,data:()=>record}
    },
    setDoc:saveRecord,serverTimestamp:()=>Date.now()
   };
   await sectionSync.connect(sdk,{},uid);
   nnpApp.setState(nnpApp.getInitial(),{goHome:true,resumeAccount:uid})
  }
 });
 await p.evaluate(()=>signIn('one'));
 return p
 }
 const laptop=await device(1366);
 await laptop.evaluate(()=>open('career'));
 await laptop.click('#filesPad summary');
 await laptop.waitForFunction(async()=>JSON.parse((await readRecord('users/one/nenu_na_piccha/lastSection'))?.location||'{}').pads?.includes('filesPad'));
 await laptop.close();
 const phone=await device(390);
 assert(await phone.evaluate(()=>current==='career'&&document.getElementById('filesPad').open));
 await phone.evaluate(()=>document.querySelector('[data-nav="today"]').click());
 await phone.waitForFunction(async()=>JSON.parse((await readRecord('users/one/nenu_na_piccha/lastSection')).location).page==='today');
 const desktop=await device(1366);
 assert.equal(await desktop.getAttribute('body','data-view'),'today');
 await phone.evaluate(()=>document.querySelector('[data-nav="projects"]').click());
 await phone.waitForFunction(async()=>JSON.parse((await readRecord('users/one/nenu_na_piccha/lastSection')).location).page==='projects');
 await desktop.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
 await desktop.waitForFunction(()=>current==='projects');
 await desktop.evaluate(()=>{open('career');document.getElementById('taskText').value='unfinished'});
 await phone.evaluate(()=>document.querySelector('[data-nav="today"]').click());
 await phone.waitForFunction(async()=>JSON.parse((await readRecord('users/one/nenu_na_piccha/lastSection')).location).page==='today');
 await desktop.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
 await desktop.waitForTimeout(150);
 assert.equal(await desktop.inputValue('#taskText'),'unfinished');
 await desktop.evaluate(()=>signIn('two'));
 assert.equal(await desktop.getAttribute('body','data-view'),'home');
 console.log('Laptop to phone, phone to laptop, foreground resume and account separation passed')
 }finally{await browser.close()}
})()
