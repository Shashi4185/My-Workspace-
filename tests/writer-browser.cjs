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
 await p.evaluate(()=>open('writer'));
 p.setDefaultTimeout(3500);
 for(const width of [390,1366]){
  await p.setViewportSize({width,height:800});
  const layout=await p.evaluate(async()=>{
   const faces=await document.fonts.load('12pt "Courier Prime"');
   const [story,script]=['#story-treatment','.ws-script'].map(sel=>document.querySelector(sel));
   return faces.length>0&&script.getBoundingClientRect().top>story.getBoundingClientRect().bottom&&
    [story,script].every(el=>getComputedStyle(el).fontFamily.includes('Courier Prime')&&getComputedStyle(el).fontSize==='16px')
  });
  assert(layout,'Stacked Courier Prime editors at '+width);
  for(const name of ['Story','Screenplay']){
   await p.getByRole('button',{name:'Fullscreen for '+name,exact:true}).click();
   await p.waitForSelector('.writing-full');
   assert(await p.evaluate(()=>document.querySelector('.writing-full').offsetHeight===innerHeight));
   assert.equal(await p.locator('.write-card:visible').count(),1);
   assert.equal(await p.locator('.writing-full :is(textarea,.ws-script)').evaluate(el=>el===document.activeElement),true);
   await p.click('.writing-full button.write-fullscreen');
   await p.waitForSelector('.writing-full',{state:'detached'});
  }
 }
 await p.getByRole('button',{name:'Fullscreen for Story',exact:true}).click();
 await p.fill('#story-treatment','Maya waits for a friend.');
 await p.click('.writing-full button.write-fullscreen');
 await p.waitForSelector('.writing-full',{state:'detached'});
 assert.equal(await p.inputValue('#story-treatment'),'Maya waits for a friend.');
 await p.locator('.ws-script').click();await p.keyboard.type('INT. CAFE');
 await p.keyboard.press('Enter');await p.keyboard.type('Maya waits.');
 await p.keyboard.press('Enter');await p.selectOption('[aria-label="Screenplay format"]','h3');
 await p.keyboard.type('MAYA');await p.keyboard.press('Enter');await p.keyboard.type('Hello.');
 assert.equal(await p.innerText('.ws-script h4'),'Hello.');
 await p.evaluate(()=>Object.defineProperty(document,'fullscreenEnabled',{value:false,configurable:true}));
 await p.getByRole('button',{name:'Fullscreen for Screenplay',exact:true}).click();
 await p.keyboard.type(' Again.');
 await p.keyboard.press('Escape');
 assert.equal(await p.locator('.writing-full').count(),0);
 assert.equal(await p.innerText('.ws-script h4'),'Hello. Again.');
 await p.click('[data-advanced]');
 const go=i=>p.click('.ws-side [data-pane="'+i+'"]');
 async function add(i,name,values={}){
 await go(i);await p.click('[data-add]');
 await p.fill('form [name=name]',name);
 for(const [k,v] of Object.entries(values)){
 const f=p.locator('form [name='+k+']');
 if(v===1)await f.selectOption({index:1});else await f.fill(v)
 }
 await p.click('form .accent');await p.waitForSelector('article',{state:'visible'});
 console.log(name)
 }
 await go(12);
 const treatment='Opening scene\n\n'+('A long story. '.repeat(500))+'The end.';
 await p.fill('#story-treatment',treatment);
 await go(0);
 assert.equal(await p.innerText('.ws-script h2'),'INT. CAFE');
 await add(2,'Opening',{act:'Act I',scene:1});
 await add(5,'Sam',{rate:'400',role:'Hero'});
 await add(4,'Cup',{type:1});
 await add(9,'Tea',{scene:1,item:1,person:1});
 await add(7,'Day one',{scene:1,date:'2026-12-31',time:'09:00'});
 assert.match(await p.innerText('.prod-call'),/Cup/);
 assert.match(await p.innerText('.prod-call'),/Sam/);
 await add(6,'Acting',{person:1,qty:'2',actual:'500'});
 assert.match(await p.innerText('.prod-total'),/300/);
 await add(8,'Photo',{url:'https://example.org'});
 await add(3,'Cafe shot',{scene:1,seconds:'20'});
 await p.click('[data-sketch]');
 const box=await p.locator('.ws-plan canvas').boundingBox();
 await p.mouse.move(box.x+10,box.y+10);await p.mouse.down();await p.mouse.move(box.x+50,box.y+50);await p.mouse.up();
 await p.click('.ws-plan dialog .accent');
 await go(10);assert.equal(await p.locator('article img').count(),1);assert.match(await p.innerText('.prod-results'),/Cafe shot/);
 await add(11,'Cut here',{scene:1});
 await p.click('.ws-home');await p.evaluate(()=>open('writer'));
 assert.equal(await p.inputValue('#story-treatment'),treatment);
 assert.equal(await p.innerText('.ws-script h4'),'Hello. Again.');
 await p.click('[data-advanced]');
 await go(7);assert.match(await p.innerText('.prod-call'),/Sam/);
 assert.match(await p.innerText('.prod-results'),/INT. CAFE/);
 await p.setViewportSize({width:390,height:800});
 assert(await p.evaluate(()=>document.querySelector('.ws-desk').scrollWidth<=innerWidth));
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
