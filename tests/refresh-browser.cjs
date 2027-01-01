// Optional local integration test. Requires playwright-core and Chrome.
const fs=require('fs'),path=require('path'),assert=require('assert');
(async()=>{
 const browser=await require('playwright-core').chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await browser.newPage({viewport:{width:1366,height:800}});
 await p.route('**/*',route=>{
 const url=new URL(route.request().url());
 const file=path.join('web',url.pathname==='/'?'index.html':url.pathname);
 return url.host==='localhost'&&fs.existsSync(file)&&!file.includes('sync.js')?route.fulfill({path:file}):route.abort()
 });
 const errors=[];p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 await p.goto('http://localhost/');

 p.setDefaultTimeout(4000);
 await p.evaluate(()=>navigate('projects'));
 await p.click('#brandTitle');
 assert.equal(await p.getAttribute('body','data-view'),'projects');
 await p.evaluate(()=>open('career'));
 await p.fill('#taskText','Unfinished task');
 await p.evaluate(()=>{window.marker=true;window.scrollTo(0,400)});
 await p.click('#brandTitle');
 assert.equal(await p.getAttribute('body','data-view'),'career');
 assert.equal(await p.inputValue('#taskText'),'Unfinished task');
 assert(await p.evaluate(()=>window.marker&&window.scrollY===400));
 await p.evaluate(()=>document.querySelector('#practicePad').open=true);
 await p.click('#brandTitle');
 assert(await p.evaluate(()=>document.querySelector('#practicePad').open));
 await p.evaluate(()=>{navigate('projects');window.previous=document.querySelector('#content').firstElementChild});
 await p.keyboard.down('Control');
 await p.keyboard.press('r');
 assert(await p.evaluate(()=>window.marker));
 assert(await p.evaluate(()=>window.previous.isConnected));
 await p.keyboard.press('r');
 assert(await p.evaluate(()=>window.marker&&!window.previous.isConnected));
 assert.equal(await p.getAttribute('body','data-view'),'projects');
 await p.keyboard.down('Shift');
 await Promise.all([p.waitForEvent('load'),p.keyboard.press('r')]);
 assert.equal(await p.evaluate(()=>window.marker),undefined);
 assert.equal(await p.getAttribute('body','data-view'),'home');
 assert.deepEqual(errors,[]);
 console.log('Current view, scroll, draft, Practice and full reload passed')
 }finally{await browser.close()}
})()
