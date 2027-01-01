// Optional local integration test. Requires playwright-core and Chrome.
const fs=require('fs'),path=require('path'),assert=require('assert');
(async()=>{
 const browser=await require('playwright-core').chromium.launch({channel:'chrome',headless:true});
 try{
 const context=await browser.newContext({viewport:{width:1366,height:800}});
 await context.route('**/*',route=>{
 const url=new URL(route.request().url());
 const file=path.join('web',url.pathname==='/'?'index.html':url.pathname);
 return url.host==='localhost'&&fs.existsSync(file)&&!file.includes('sync.js')?route.fulfill({path:file}):route.abort()
 });
 const errors=[];let p=await context.newPage();p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 await p.goto('http://localhost/');

 p.setDefaultTimeout(4000);

 async function reopen(view){
  await p.close();
  p=await context.newPage();p.on('pageerror',e=>errors.push(e.stack));
  p.setDefaultTimeout(4000);
  await p.goto('http://localhost/');
  assert.equal(await p.getAttribute('body','data-view'),view);
 }
 await p.evaluate(()=>navigate('today'));await reopen('today');
 await p.evaluate(()=>open('career'));
 await p.evaluate(()=>window.priorTitlePanel=document.getElementById('filesPad'));
 await p.click('#refreshTitle');
 assert(await p.evaluate(()=>!window.priorTitlePanel.isConnected&&current==='career'));
 await p.click('#filesPad summary');await reopen('career');
 assert(await p.evaluate(()=>document.querySelector('#filesPad').open));
 await p.evaluate(()=>open('writer'));
 await p.waitForSelector('.simple-writer');
 await p.fill('#story-treatment','A story');
 await reopen('writer');
 assert(await p.isVisible('#story-treatment'));
 assert.equal(await p.inputValue('#story-treatment'),'A story');
 await p.click('#refreshTitle');
 assert.equal(await p.inputValue('#story-treatment'),'A story');
 await p.click('[data-nav=home]');
 await p.evaluate(()=>open('shashi-2'));
 await p.click('[data-life-tab="journal"]');
 await reopen('shashi-2');
 assert.equal(await p.getAttribute('[data-life-tab="journal"]','aria-pressed'),'true');
 const account=uid=>p.evaluate(uid=>nnpApp.setState(nnpApp.getInitial(),{goHome:true,resumeAccount:uid}),uid);
 await account('a');await p.evaluate(()=>navigate('projects'));await account('b');
 assert.equal(await p.getAttribute('body','data-view'),'home');
 await account('a');assert.equal(await p.getAttribute('body','data-view'),'projects');
 assert.deepEqual(errors,[]);
 console.log('Reopen, Files, treatment, journal and account isolation passed')
 }finally{await browser.close()}
})()
