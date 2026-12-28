const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..','web');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const html=read('index.html');
for(const match of html.matchAll(/(?:href|src)="([^"]+)"/g)){
 const p=match[1];
 if(!/^(https?:|data:|#)/.test(p))assert(fs.existsSync(path.join(root,p)),p);
}
const manifest=JSON.parse(read('manifest.webmanifest'));
assert.equal(manifest.name,'My Work Space');
for(const icon of manifest.icons)assert(fs.existsSync(path.join(root,icon.src)),icon.src);
for(const file of ['css/style.css','css/kintsugi.css']){
 for(const match of read(file).matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)){
  if(!/^(data:|https?:)/.test(match[1]))assert(fs.existsSync(path.join(root,'css',match[1])),match[1]);
 }
}
assert(read('js/firebase-sync.js').includes('authDomain:"processos-33f30.firebaseapp.com"'));
assert(read('js/firebase-sync.js').includes("'nenu_na_piccha','workspace'"));
assert(!read('js/firebase-sync.js').includes('signInWithRedirect'));
assert(!read('js/chatgpt-sync.js').includes("fetch('/api/"));
assert(!html.includes('sidebar-photo.webp'));
const ctx2d=new Proxy({}, {get:()=>()=>ctx2d});
const map=new Map();
const classes=()=>{const s=new Set();return {toggle(c,on){on=on===undefined?!s.has(c):on;if(on)s.add(c);else s.delete(c);return on},contains:c=>s.has(c),remove:c=>s.delete(c),add:c=>s.add(c)}};
function elem(){return {classList:classes(),dataset:{},style:{},innerHTML:'',value:'',textContent:'',isConnected:true,clientWidth:900,clientHeight:250,getContext:()=>ctx2d,setAttribute(){},getAttribute(){return null},removeAttribute(){},addEventListener(){},querySelector:find,querySelectorAll:()=>[],focus(){},scrollIntoView(){},replaceChildren(){}}}
function find(s){if(!map.has(s))map.set(s,elem());return map.get(s)}
const doc={querySelector:find,getElementById:id=>find('#'+id),querySelectorAll:()=>[],documentElement:elem(),body:elem(),addEventListener(){},createElement:elem};
const items=new Map();
const storage={getItem:k=>items.get(k)||null,setItem:(k,v)=>items.set(k,String(v)),removeItem:k=>items.delete(k)};
const sandbox={document:doc,localStorage:storage,sessionStorage:storage,console,Intl,Date,URL,Map,Set,structuredClone,setInterval(){},setTimeout(){},clearTimeout(){},alert(){},confirm:()=>true,prompt:()=>null,ResizeObserver:class{constructor(fn){this.fn=fn}observe(){this.fn()}disconnect(){}},MutationObserver:class{observe(){}},location:{reload(){}},matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},scrollTo(){}};
sandbox.window=sandbox;
const env=vm.createContext(sandbox);
for(const f of ['js/lifestyle.js','js/kintsugi.js','js/practice.js','js/python.js','js/notes.js','js/tests.js','js/app.js','js/chatgpt-sync.js'])vm.runInContext(read(f),env,{filename:f});
function run(s){return vm.runInContext(s,env)}
const state=run('window.nnpApp.getState()');
assert.equal(state.projects.length,4);
assert(state.projects.every(p=>!p.streakDays?.length));
assert.equal(state.projects.find(p=>p.id==='shashi-2').lifestyle.budget.income,0);
assert(find('#content').innerHTML.includes('k-summary'));
run("open('career')");
assert(find('#content').innerHTML.includes('Resume Learning'));
assert(!find('#content').innerHTML.includes('g-p-6ae'));
run('importGenAi()');
let career=run("get('career')");
assert.equal(career.tasks.length,23);
assert(find('#content').innerHTML.includes('Current · Variables / Data Types'));
assert(find('#content').innerHTML.includes('Python Operators</strong><small>Locked'));
assert.equal(run("topicTests.questions(get('career').tasks[0]).length"),10);
assert.equal(run("topicTests.eligible(get('career'),get('career').tasks[1])"),false);
assert.equal(career.tasks.filter(t=>t.done).length,0);
run("open('writer')");
assert(find('#content').innerHTML.includes('Writer')||find('#content').innerHTML.includes('story'));
run("open('shashi-2')");
assert(find('#content').innerHTML.includes('Day 01'));
run("navigate('home')");
assert(find('#content').innerHTML.includes('Streak Check'));
console.log('Static assets, account-safe defaults, Kintsugi, learning roadmap and project navigation: passed.');

run("todayPage()");
assert.equal(run("focusEntries().length"),0);
const submit=()=>find('#focusAdd').onsubmit({preventDefault(){}});
find('#focusText').value='Practice tuples';
find('#focusProject').value='career';
submit();
const priority=run("focusEntries()[0]");
assert.equal(priority.text,'Practice tuples');
const row=elem();
row.dataset={focusId:priority.id,focusEdit:priority.id,focusRemove:priority.id};
doc.querySelectorAll=s=>['[data-focus-edit]','[data-focus-remove]','[data-focus-id]'].includes(s)?[row]:[];
run('bindFocus()');
row.checked=true;row.onchange();
const remove=row.onclick;
const edit=elem();edit.dataset=row.dataset;
doc.querySelectorAll=s=>s==='[data-focus-edit]'?[edit]:[];
run('bindFocus()');
edit.onclick();
find('#focusText').value='Submit the Tuples test';
find('#focusProject').value='';
submit();
assert.equal(run('focusEntries()[0].text'),'Submit the Tuples test');
assert.equal(run('focusEntries()[0].projectId'),'');
assert(run('focusEntries()[0].done'));
assert.equal(run('focusEntries(streakShift(focusDate(),1)).length'),0);
assert.equal(run("focusDate(new Date('2026-12-26T18:29:59Z'))"),'2026-12-26');
assert.equal(run("focusDate(new Date('2026-12-26T18:30:00Z'))"),'2026-12-27');
remove();
assert.equal(run('focusEntries().length'),0);
console.log('Daily priorities: create, check, edit, date boundary and delete passed.');

// A remote test should appear in place without writing the project back to Firebase.
run("open('career')");
const originalFind=doc.querySelector;
doc.querySelector=s=>['#quizBody form','dialog[open]','#testReply','#taskText'].includes(s)?null:originalFind(s);
assert(run('window.nnpApp.canRefresh()'));
const remote=run('window.nnpApp.getState()');
const lesson=remote.projects.find(p=>p.id==='career');
lesson.last='2026-01-01T00:00:00.000Z';
lesson.tasks[0].activeTest={rows:Array.from({length:10},(_,i)=>['Question '+i,'a','b','c'])};
sandbox.remote=remote;
run('window.nnpApp.setState(remote)');
assert(find('#content').innerHTML.includes('Start new test'));
assert.equal(run("get('career').last"),lesson.last);
doc.querySelector=s=>s==='#quizBody form'?elem():null;
assert(!run('window.nnpApp.canRefresh()'));
doc.querySelector=s=>s==='#testReply'?{value:'draft'}:null;
assert(!run('window.nnpApp.canRefresh()'));
doc.querySelector=originalFind;
console.log('Live lesson refresh and draft protection passed.');
const flow=run('topicTests');
const sample=structuredClone(career);
for(const lesson of sample.tasks){
 const rows=flow.questions(lesson);
 assert.equal(rows.length,10);
 assert.equal(rows.filter(r=>r[2]==='python'&&Array.isArray(r[3])).length,5);
 assert(rows.every((r,i)=>i%2===1?r[2]==='python':r.length===5));
 const old={...lesson,activeTest:{rows:Array.from({length:10},(_,i)=>['Old '+i,'a','b','c']),answers:[null,2,null,null,null,null,null,null,null,null]}};
 assert(flow.upgrade(old));
 assert.equal(old.activeTest.rows[1][0],'Old 1');
 assert.equal(old.activeTest.rows.filter(r=>r[2]==='python').length,5);
 assert(!flow.upgrade(old));
 for(const row of rows.filter(r=>r.length===5))assert.equal(new Set(row.slice(1)).size,4);
}
assert(!flow.eligible(sample,sample.tasks[0]));
sample.tasks[0].lessonFinished=true;
assert(flow.eligible(sample,sample.tasks[0]));
assert(!flow.eligible(sample,sample.tasks[1]));
sample.tasks.forEach(t=>{t.done=true;t.testScores=[80]});
delete sample.tasks[0].testScores;
sample.tasks.push({text:'Build a calculator',done:false},{text:'Data handling',roadmapOrder:24,roadmapTopic:true,done:false});
assert.equal(flow.next(sample),sample.tasks[0]);
assert(!flow.finished(sample));
sample.tasks[0].testScores=[0];
assert(!flow.next(sample));
assert(!flow.finished(sample));
sample.tasks[23].done=true;
assert(flow.finished(sample));
assert.equal(flow.next(sample).text,'Data handling');
console.log('Mixed tests, topic gates, missing assessments and Python completion passed.');

// Exercise navigation with synthetic touch events, without touching user data.
{
 const page=find('.test-page'),listeners={};
 page.addEventListener=(name,fn)=>listeners[name]=fn;
 const topic=sample.tasks[0];
 topic.activeTest={rows:flow.questions(topic)};
 flow.bind(sample);
 find('#quizList').onclick({target:{closest:()=>({dataset:{quiz:'0'}})}});
 function gesture(dx,dy,editing=false){
  listeners.touchstart({touches:[{clientX:100,clientY:100}],target:{closest:()=>editing}});
  listeners.touchend({touches:[],changedTouches:[{clientX:100+dx,clientY:100+dy}]});
 }
 const onQuestion=n=>assert(page.innerHTML.includes('Question '+n+' of 10'));
 onQuestion(1);
 assert.equal((page.innerHTML.match(/<small>Code<\/small>/g)||[]).length,5);
 assert(page.innerHTML.includes('Multiple choice'));
 gesture(-90,160);onQuestion(1);
 gesture(-80,0);onQuestion(2);
 gesture(85,4);onQuestion(1);
 find('form').onchange({target:{name:'answer',value:'2'}});
 gesture(-80,0);onQuestion(2);
 assert(page.innerHTML.includes('Python code')&&!page.innerHTML.includes('type="radio"'));
 const editor=find('textarea');
 editor.value='def solve(x):\n    return int(x)';editor.oninput();
 gesture(-90,0,true);onQuestion(2);
 find('[data-all]').onclick();
 assert.equal((page.innerHTML.match(/data-review=/g)||[]).length,10);
 assert(page.innerHTML.includes('1/10 answered'));
 assert(page.innerHTML.includes('return int(x)'));
 assert(page.innerHTML.includes('disabled>Submit test'));
 const previous=topic.testScores.length;
 find('form').onsubmit({preventDefault(){}});
 assert.equal(topic.testScores.length,previous);
 find('[data-return]').onclick();onQuestion(2);
 assert(page.innerHTML.includes('return int(x)'));
 assert.equal(topic.activeTest.answers[0],2);
 console.log('Swipe navigation, overview, draft retention and incomplete submission guard passed.');
}

{
 const p=structuredClone(career);
 const notes=run('lessonNotes');
 p.tasks.forEach((t,i)=>{
  const html=notes.content(p,t,i);
  assert.equal((html.match(/<article>/g)||[]).length,2);
  assert.equal((html.match(/<small>Output/g)||[]).length,2);
 });
 p.tasks[0].done=true;
 p.tasks[0].testScores=[90];
 p.tasks[1].lessonFinished=true;
 const grid=flow.tasks(p);
 assert(grid.includes('data-notes="0"'));
 assert(grid.includes('data-notes="1"'));
 assert(!grid.includes('data-notes="2"'));
 assert(notes.content(p,p.tasks[9],9).includes('Unpack a record'));
 assert(notes.content(p,{text:'Custom',notes:'<b>safe</b>'},-1).includes('&lt;b&gt;'));
 console.log('Topic notes, examples and access rules passed.');
}
{
 const notes=run('lessonNotes');
 const library=notes.library(career.roadmap.phases);
 assert.equal(library.split('Show answer').length-1,52);
 assert(library.includes('IM-1Y9GT0Fw'));
 assert(notes.content(career,{text:'Tool calling and MCP'},-1).includes('Model Context Protocol'));
 for(let i=0;i<23;i++) assert(notes.content(career,career.tasks[i],i).includes('Show answer'));
}
