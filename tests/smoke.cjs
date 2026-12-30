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
for(const f of ['js/lifestyle.js','js/kintsugi.js','js/practice.js','js/python.js','js/curriculum.js','js/notes.js','js/tests.js','js/writer.js','js/app.js','js/chatgpt-sync.js'])vm.runInContext(read(f),env,{filename:f});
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
assert.equal(career.tasks.length,86);
assert(find('#content').innerHTML.includes('Current · Variables / Data Types'));
assert(find('#content').innerHTML.includes('Python Operators</strong><small>Locked'));
assert.equal(run("topicTests.questions(get('career').tasks[0]).length"),10);
assert.equal(run("topicTests.eligible(get('career'),get('career').tasks[1])"),false);
assert.equal(career.tasks.filter(t=>t.done).length,0);
assert.equal(typeof sandbox.writerStudio,'function');
let studio;
sandbox.writerStudio=(root,project,draft,save,overview)=>{studio={draft,save,overview}};
run("open('writer')");
assert.equal(studio.draft.title,'My Project');
assert.equal(run("get('writer').stories.length"),0);
studio.draft.body='INT. STUDIO';
studio.save();
run("open('writer')");
assert.equal(studio.draft.body,'INT. STUDIO');
studio.overview();
assert(find('#content').innerHTML.includes('Open editor'));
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
const sample=structuredClone(career);sample.tasks.length=23;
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
 p.tasks.slice(0,23).forEach((t,i)=>{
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
 assert.equal(career.roadmap.phases.length,20);
 for(const t of career.tasks.slice(23)){
  const page=notes.content(career,t,-1);
  assert(page.includes('Hands-on practice')&&page.includes('Worked example'));
  const rows=flow.questions(t);
  assert.equal(rows.length,10);assert(flow.available(t));
  assert.equal(new Set(rows.map(r=>r[0])).size,10);
  rows.forEach((r,i)=>assert(i%2?r[2]==='python':new Set(r.slice(1)).size===4));
 }
 assert(notes.content(career,{text:'Tool calling and MCP'},-1).includes('Model Context Protocol'));
 for(let i=0;i<23;i++) assert(notes.content(career,career.tasks[i],i).includes('Show answer'));
}
{
 const old=structuredClone(career);
 old.tasks.length=23;
 old.roadmap.version='genai-roadmap-template-v1';
 old.roadmap.totalTopics=75;
 old.roadmap.targetDate='2030-03-01';
 old.tasks.forEach((t,i)=>{delete t.phase;t.done=i<9});
 old.tasks[0].notes='personal';
 old.tasks[0].testScores=[40,90];
 old.tasks[9].activeTest={rows:flow.questions(old.tasks[9]),answers:[0,'draft']};
 old.tasks.push({id:'own',text:'Personal practice',done:true});
 const prior=JSON.stringify(old.tasks);
 const migrate=run('upgradeCourse');
 migrate({projects:[old]});
 assert.equal(old.tasks.length,87);
 assert.equal(old.roadmap.targetDate,'2030-03-01');
 assert.equal(flow.next(old),old.tasks[9]);
 assert.equal(old.tasks.filter(t=>t.phase===1&&t.done).length,9);
 assert.equal(JSON.stringify(old.tasks.slice(0,24).map(({phase,...rest})=>rest)),prior);
 const once=JSON.stringify(old);
 migrate({projects:[old]});
 assert.equal(JSON.stringify(old),once);
 old.tasks.slice(0,23).forEach(t=>{t.done=true;t.testScores=[70]});
 for(const t of old.tasks.slice(24)){
  assert.equal(flow.next(old),t);
  assert(!flow.eligible(old,t));
  t.lessonFinished=true;
  assert(flow.eligible(old,t));
  assert(run('lessonNotes').content(old,t,-1).includes('Show answer'));
  t.done=true;t.testScores=[80];
 }
 assert(!flow.next(old));
 assert.equal(run('pct')(old),100);
 console.log('Migration, saved answers, scores and all 20 phase gates passed.');
}

{
 const p=structuredClone(career);
 p.learningAssessments=[{topic:'External',score:100}];
 p.tasks[3].activeTest={answers:[0]};
 assert(flow.accuracy(p).includes('No submitted tests yet'));
 p.tasks[0].testScores=[0];
 assert(flow.accuracy(p).includes('0 / 10 correct'));
 p.tasks[0].testScores=[80,100];
 p.tasks[23].testScores=[50];
 const view=flow.accuracy(p);
 assert(view.includes('23 / 30 correct'));
 assert(view.includes('76.7%'));
 assert(view.includes('18 / 20 correct')&&view.includes('Latest 10 / 10'));
 assert(view.includes('90%')&&view.includes('50%'));
 assert.equal(flow.accuracy({id:'writer'}),'');
 const units=run('curriculum.topics');
 assert(units.every(u=>u.refs.length<=1));
 assert.equal(units.filter(u=>u.refs.length).length,52);
 assert.equal(new Set(units.flatMap(u=>u.refs)).size,52);
 console.log('Accuracy, retakes, drafts and roadmap coverage passed.');
}
{
 const course=run('curriculum');
 const prior=structuredClone(career);
 prior.roadmap.version='genai-20-v2';
 prior.roadmap.totalTopics=61;
 prior.tasks=prior.tasks.filter(t=>!course.find(t)?.previous);
 for(const [i,g] of course.groups.entries()){
  prior.tasks.push({text:g.name,roadmapTopic:true,phase:5,id:'group-'+i,done:false});
 }
 assert.equal(prior.tasks.length,61);
 prior.tasks.slice(0,29).forEach(t=>{t.done=true;t.testScores=[80]});
 const completed=prior.tasks.find(t=>t.id==='group-0');
 Object.assign(completed,{notes:'Study log',lessonFinished:true,done:true,testScores:[60,90]});
 const draft=prior.tasks.find(t=>t.id==='group-1');
 draft.lessonFinished=true;
 draft.activeTest={rows:flow.questions(draft),answers:[1,'def solve(x): return x']};
 const saved=JSON.stringify(draft.activeTest);
 const migrate=run('upgradeCourse');
 migrate({projects:[prior]});
 assert.equal(prior.tasks.filter(t=>t.roadmapTopic).length,86);
 assert.equal(new Set(prior.tasks.map(t=>t.id)).size,prior.tasks.length);
 assert.equal(prior.roadmap.totalTopics,86);
 assert.equal(completed.notes,'Study log');
 assert.equal(JSON.stringify(draft.activeTest),saved);
 assert(flow.eligible(prior,draft));
 assert(flow.accuracy(prior).includes('247 / 310 correct'));
 assert(flow.tasks(prior).includes('Previous combined lessons'));
 const child=flow.next(prior);
 assert.equal(child.text,'NumPy arrays and shapes');
 assert(child.lessonFinished&&!child.done&&!child.testScores);
 assert(flow.eligible(prior,child));
 assert.equal(flow.questions(child).length,10);
 child.testScores=[90];child.done=true;
 assert.equal(flow.next(prior).text,'Indexing and broadcasting');
 const snapshot=JSON.stringify(prior);
 migrate({projects:[prior]});
 assert.equal(JSON.stringify(prior),snapshot);
 const refs=course.topics.flatMap(t=>t.refs);
 assert.equal(refs.length,52);
 assert.equal(course.topics.length,63);
 assert.equal(new Set(course.topics.map(t=>t.name)).size,63);
 console.log('Combined lesson history, active drafts, accuracy and separate test gates passed.');
}

{
 const t=structuredClone(career.tasks[10]);
 const rows=flow.questions(t);
 assert.equal(new Set(rows.filter(r=>r[2]!=='python').map(r=>r[0].split('\n')[0])).size,5);
 for(const row of rows.filter(r=>r[2]==='python')){
  assert.equal(run('practice').source(row[5],row[4]),row[1]);
 }
 const old=rows.map((r,i)=>i%2?['Old exercise','def solve(x): return x','python',[]]:['What does this print?\nx, y = 25, 6\nv = {x,y,x,x+y}\nprint(sum(v))','62','1','2','3']);
 t.activeTest={rows:old.slice(),answers:[1,null,2,null,0,null,null,null,null,null]};
 assert(flow.upgrade(t));
 for(const i of [0,2,4])assert.equal(t.activeTest.rows[i],old[i]);
 for(const i of [1,3,5,6,7,8,9])assert.equal(t.activeTest.rows[i][0],rows[i][0]);
 assert(!flow.upgrade(t));
 assert.equal(t.activeTest.answers[4],0);
 console.log('Sets expressions, varied questions and partial quiz migration passed.');
}
{
 for(const t of career.tasks){
  const quiz=flow.questions(t);
  const choices=quiz.filter(r=>r[2]!=='python');
  assert.equal(choices.length,5);
  assert(new Set(choices.map(r=>r[0].split('\n')[0])).size>=3,t.text);
  assert(!quiz.some(r=>r[0].includes('Given a nonempty list x of integers representing')));
 }
 const p=structuredClone(career),t=p.tasks[23];
 t.activeTest={rows:flow.questions(t).map((r,i)=>i%2?['Given a nonempty list x of integers representing IDs','old','python',[]]:['Which concept fits this requirement?','a','b','c','d']),answers:[0,'result = x']};
 assert(flow.upgrade(t));
 assert.equal(t.activeTest.rows[1][1],'old');
 assert.equal(t.activeTest.answers[1],'result = x');
 assert.equal(t.activeTest.rows[3][0],flow.questions(t)[3][0]);
 assert(!flow.upgrade(t));
 console.log('All 86 quiz formats and saved coding drafts passed.');
}
(async()=>{
 const p=structuredClone(career),t=p.tasks[10];
 for(const prior of p.tasks.slice(0,10)){prior.done=true;prior.testScores=[90]}
 t.lessonFinished=true;
 t.activeTest={rows:flow.questions(t),answers:[0]};
 flow.bind(p);
 find('#quizList').onclick({target:{closest:()=>({dataset:{quiz:'10'}})}});
 const editor=find('textarea');
 editor.value='x=[3,1,3]\nprint(x)';
 editor.oninput();
 assert.equal(find('[data-lines]').textContent,'1\n2');
 assert(find('[data-highlight]').innerHTML.includes('py-call'));
 run("pythonRunner.run=async (code,cases,preview)=>preview?{output:'[3, 1, 3]\\n'}:{ok:false,values:[[3,1,3],[3,1,3],[3,1,3]]}");
 await find('[data-run]').onclick();
 assert.equal(find('[data-console]').textContent,'[3, 1, 3]\n');
 assert.equal(find('[data-cases]').open,false);
 assert(find('pre').textContent.includes('Case 1'));
 console.log('Terminal output stays separate from grading passed.');
 const pad=find('#practicePad'),practice=run('pythonPractice');
 assert(practice.section(career).includes('<strong>Practice</strong>'));
 assert.equal(practice.section({id:'writer'}),'');
 const snapshot=JSON.stringify(career);
 storage.setItem('nnp-python-practice-v1:local','print("old draft")');
 practice.bind(career);pad.open=true;pad.ontoggle();
 assert.equal(editor.value,'print("old draft")');
 editor.value='x = [3, 1, 3]\nprint(x)';editor.oninput();
 await find('[data-execute]').onclick();
 assert.equal(find('[data-terminal]').textContent,'[3, 1, 3]\n');
 editor.value='';
 practice.bind(career);pad.ontoggle();
 assert.equal(editor.value,'x = [3, 1, 3]\nprint(x)');
 const nameFile=(selector,name)=>{sandbox.prompt=()=>name;find(selector).onclick()};
 const switchFile=file=>find('[data-files]').onclick({target:{closest:()=>({dataset:{file}})}});
 nameFile('[data-new-file]','loops');
 assert.equal(editor.value,'');
 assert.equal(find('[data-filename]').textContent,'loops.py');
 editor.value='for i in range(3): print(i)';editor.oninput();
 nameFile('[data-new-file]','PRACTICE.PY');
 assert.equal(find('[data-filename]').textContent,'loops.py');
 nameFile('[data-rename-file]','iteration.py');
 switchFile(0);
 assert.equal(editor.value,'x = [3, 1, 3]\nprint(x)');
 switchFile(1);
 assert.equal(editor.value,'for i in range(3): print(i)');
 find('[data-save-file]').onclick();
 practice.bind(career);pad.ontoggle();
 assert.equal(find('[data-filename]').textContent,'iteration.py');
 assert.equal(editor.value,'for i in range(3): print(i)');
 assert.equal(JSON.parse(storage.getItem('nnp-python-files-v2:local')).files.length,2);
 const picker=find('[data-picker]');
 picker.files=[{name:'loops.py',size:7,text:async()=>'print(1)'},{name:'iteration.py',size:7,text:async()=>'print(2)'},{name:'ignore.txt',size:1}];
 await picker.onchange();
 assert.equal(editor.value,'print(1)');
 const imported=JSON.parse(storage.getItem('nnp-python-files-v2:local')).files;
 assert.equal(imported.length,4);
 assert.equal(imported[3].name,'iteration (2).py');
 assert.equal(imported[1].code,'for i in range(3): print(i)');
 picker.files=[{name:'windows.py',size:11,text:async()=>'a=1\r\nb=2\r\n'}];
 await picker.onchange();
 assert.equal(editor.value,'a=1\nb=2\n');
 await picker.onchange();
 assert.equal(JSON.parse(storage.getItem('nnp-python-files-v2:local')).files.length,5);
 const folder=find('[data-folder]');
 folder.files=[{...picker.files[0],webkitRelativePath:'root/A/windows.py'},{...picker.files[0],webkitRelativePath:'root/B/C/windows.py'}];
 await folder.onchange();
 await folder.onchange();
 nameFile('[data-new-folder]','Empty');
 const tree=JSON.parse(storage.getItem('nnp-python-files-v2:local'));
 assert.deepEqual(tree.folders,['Empty']);
 assert.equal(tree.files.length,6);
 assert.equal(tree.files[4].name,'A/windows.py');
 assert.equal(tree.files[5].name,'B/C/windows.py');
 assert(find('[data-files]').innerHTML.includes('data-path="B/C/"'));
 nameFile('[data-practice-new]','from-practice');
 assert.equal(find('[data-filename]').textContent,'from-practice.py');
 console.log('Practice file migration, duplicate prevention, rename, switch and reopen passed.');
 assert.equal(JSON.stringify(career),snapshot);
 console.log('Practice editor, terminal, draft restoration and progress isolation passed.');
})().catch(e=>{console.error(e);process.exitCode=1})
{
 const page=run('pythonPractice').section(career);
 assert(page.includes('id="filesPad"')&&page.includes('data-new-file')&&page.includes('data-practice-new'));
 assert(page.includes('data-link-folder'));
 assert(page.indexOf('data-files')>page.indexOf('id="filesPad"'));
}
