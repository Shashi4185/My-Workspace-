
const KEY='nnp-v1', initial={profile:{name:'',email:'',photo:''},projects:[
{id:'writer',name:'Writer',kind:'writer',icon:'✍️',tasks:[],notes:'',next:'Create your first story',stories:[],history:[]},
{id:'jarvis',name:'JARVIS',kind:'general',icon:'🤖',tasks:[],notes:'Plan the first voice commands, Android integration, and laptop connectivity.',next:'Plan first voice command',history:[]},
{id:'career',name:'Gen AI Developer',kind:'general',icon:'🎓',tasks:[],notes:'GenAI learning, teaching and software work.',next:'Continue learning',history:[]}],last:null};
window.nnpLifestyle.ensure(initial);
let db;try{db=JSON.parse(localStorage.getItem(KEY))||structuredClone(initial)}catch{db=structuredClone(initial)}
function migrateProjectNames(data){
  const career=data.projects?.find(p=>p.id==='career');
  if(career && career.name==='Career & Skills'){career.name='Gen AI Developer';return true}
  return false;
}
if(Number(migrateProjectNames(db))+Number(window.nnpLifestyle.ensure(db))){try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}}
const $=s=>document.querySelector(s),escapeHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),save=()=>{if(window.nnpSync?.save(db))return;try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){alert("Device storage is full. Export a backup to keep your changes.")}},get=id=>db.projects.find(p=>p.id===id),uid=()=>Math.random().toString(36).slice(2),pct=p=>p.kind==='lifestyle'?window.nnpLifestyle.percent(p):p.roadmap?.totalTopics?Math.round(p.tasks.filter(t=>t.roadmapTopic&&t.done).length/p.roadmap.totalTopics*100):p.tasks.length?Math.round(p.tasks.filter(t=>t.done).length/p.tasks.length*100):0;
let current='home',currentStory=null;
let workspaceLocked=false;try{workspaceLocked=sessionStorage.getItem('nnp-locked')==='yes'}catch(e){}
function header(a,b){
  rememberSection(current==='catch'?{project:catchProject}:{});
  $('#refreshTitle').textContent=a;$('#refreshTitle').disabled=workspaceLocked;$('#pageSubtitle').textContent=b;
  document.body.dataset.view=current;
  refreshAvatar();
  const active=['home','profile','today','activity'].includes(current)?current:current==='locked'?'':'projects';
  document.querySelectorAll('[data-nav]').forEach(b=>{
    const selected=b.dataset.nav===active;
    b.classList.toggle('active',selected);
    if(selected)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
  });
  setMenu(false);
}
function button(label,action){return `<button class="secondary" data-action="${action}">${label}</button>`}
// Optional general-purpose learning roadmap; saved account progress remains authoritative.
const genAiSeed={
 version:'genai-20-v3',totalTopics:23+curriculum.topics.length,targetDate:'',sourceDate:'',
 phases:curriculum.names,
 completed:[],
 remaining:['Variables / Data Types','Python Operators','Conditional Statements','For / While Loops','Basic Python Programs','Functions','Lists / List Methods','List Slicing','List Comprehension','Tuples','Sets','Dictionaries','Advanced Strings','Lambda Functions','Map / Filter / Reduce','Exception Handling','File Handling / JSON','OOP','Modules / Packages','Iterators / Generators','Decorators','Virtual Environments / Pip','Python Mini Projects'],
 note:'Complete each topic by submitting its test. The remaining phases can be tracked as you learn.'
};
const topicKey=t=>String(t||'').toLowerCase().replace(/[^a-z0-9]/g,'');
function importGenAi(){
  const p=get('career');if(!p)return;
  if(p.roadmap)return;
  if(!confirm('Add the GenAI learning roadmap? Your existing tasks, notes and saved progress will be retained.'))return;
  applyGenAiSeed(p);
  p.history.unshift(new Date().toLocaleString()+' — Added the GenAI learning roadmap.');
  save();open(p.id);
}
function upgradeCourse(data){
 const p=data.projects?.find(x=>x.id==='career');
 if(p&&p.roadmap?.version!==genAiSeed.version)applyGenAiSeed(p);
}
function applyGenAiSeed(p){
  const topics=[...genAiSeed.completed,...genAiSeed.remaining];
  const all=topics.concat(curriculum.topics.map(r=>r.name));
  const former=new Map();
  p.tasks=p.tasks.filter(t=>{
    if(!t.roadmapTopic||!curriculum.groups.some(g=>g.name===t.text))return true;
    former.set(t.text,t);
    if(!t.done&&!t.lessonFinished&&!t.testScores?.length&&!t.activeTest&&!t.testRequest&&!t.testsStarted&&!t.notes&&!t.pastQuestions?.length&&!t.firstPrompts?.length){
      (p.previousRoadmapTasks??=[]).push(t);
      return false;
    }
    t.legacyGroup=true;t.roadmapTopic=false;t.learningTopic=true;t.phase=0;
    delete t.roadmapOrder;
    return true;
  });
  all.forEach((name,i)=>{
    const unit=curriculum.topics[i-topics.length];
    let t=p.tasks.find(t=>topicKey(t.text)===topicKey(name));
    if(!t&&i<topics.length)t=p.tasks.find(x=>x.roadmapTopic&&x.roadmapOrder===i+1);
    if(!t){t={id:unit?'genai-unit-'+topicKey(name):'genai-topic-'+(i+1),text:name,done:i<genAiSeed.completed.length};if(p.tasks.some(x=>x.id===t.id))t.id=uid();p.tasks.push(t)}
    else if(i<genAiSeed.completed.length)t.done=true;
    t.roadmapTopic=true;t.roadmapOrder=i+1;
    t.phase=unit?.phase||1;
    const prior=former.get(unit?.previous);
    if(prior&&(prior.done||prior.lessonFinished))t.lessonFinished=true;
  });
  let extra=0;
  for(const t of p.tasks)if(t.roadmapTopic&&!t.phase)t.roadmapOrder=all.length+(++extra);
  p.roadmap={...p.roadmap,version:genAiSeed.version,totalTopics:all.length+extra,targetDate:p.roadmap?.targetDate||"",sourceDate:p.roadmap?.sourceDate||"",phases:genAiSeed.phases,pythonTopics:topics.length,practiceNote:p.roadmap?.practiceNote||genAiSeed.note};
  if(!p.next||p.next==='Continue learning')p.next='Start Python fundamentals';
}
function roadmapDetails(p){
  if(p.id!=='career')return '';
  if(!p.roadmap)return `<section class="section card learning-card"><h2>GenAI learning roadmap</h2><p>Add a Python learning checklist and roadmap phases. Existing tasks and notes will stay intact.</p>${button('Add roadmap','importGenAi')}</section>`;
  const done=p.tasks.filter(t=>t.roadmapTopic&&t.done).length;
  const pythonDone=p.tasks.filter(t=>t.roadmapTopic&&t.roadmapOrder<=p.roadmap.pythonTopics&&t.done).length;
  const next=topicTests.step(p);
  return `<section class="section card learning-card"><h2>GenAI learning roadmap</h2>
  <div class="learning-metrics"><div><span class="muted">Overall progress</span><strong>${pct(p)}%</strong><span>${done} / ${p.roadmap.totalTopics} topics</span></div><div><span class="muted">Python phase</span><strong>${pythonDone} / ${p.roadmap.pythonTopics}</strong><span>${Math.max(0,p.roadmap.totalTopics-done)} topics remaining</span></div></div>
  <div class="progress"><div style="width:${pct(p)}%"></div></div>
  <p><b>Current roadmap topic:</b> ${escapeHTML(next)}</p>
  <p><b>Target completion:</b> ${escapeHTML(p.roadmap.targetDate||'Not set')}</p>
  <h3>20 roadmap phases</h3><p class="muted">86 individual topics · 23 Python topics and 63 later topics. Each topic has its own notes, example and 10-question test.</p><ol class="roadmap-phases">${p.roadmap.phases.map((phase,i)=>{
   const group=p.tasks.filter(t=>t.phase===i+1);
   return `<li><a href="#phase-${i+1}">${escapeHTML(phase)}</a><small>${group.filter(t=>t.testScores?.length).length} / ${group.length} tested</small></li>`
  }).join('')}</ol>
  <a href="https://youtu.be/IM-1Y9GT0Fw" target="_blank" rel="noopener noreferrer">CodeHelp roadmap ↗</a>
  ${lessonNotes.library()}
  <h3>Catch-up notes</h3><p class="muted">${escapeHTML(p.roadmap.practiceNote)}</p>${(p.chatgptSessions||[]).slice(0,5).map(u=>`<p class="small">${escapeHTML(u.topic)} · ${u.completed?'Completed':'Practiced'}${u.summary?' — '+escapeHTML(u.summary):''}</p>`).join('')}${p.learningAssessments?.length?`<h3>Latest recorded assessment</h3><p>${escapeHTML(p.learningAssessments[0].topic)}: ${p.learningAssessments[0].score}%</p>`:''}<p class="hint">Open the current lesson in Tasks for notes and examples. Submitting a test marks the topic complete.</p></section>`;
}
function progressLabel(p,detailed=false){
 if(p.kind==='lifestyle')return window.nnpLifestyle.completed(p)+' / 90 days complete · '+pct(p)+'%';
 if(p.roadmap){const n=p.tasks.filter(t=>t.roadmapTopic&&t.done).length;return detailed?`${n} of ${p.roadmap.totalTopics} roadmap topics · ${pct(p)}%`:`${pct(p)}% roadmap complete`}
 return detailed?`${p.tasks.filter(t=>t.done).length} of ${p.tasks.length} tasks complete · ${pct(p)}%`:`${pct(p)}% tasks complete`;
}
function projectTiles(detailed=false){
  return db.projects.map(p=>`<button type="button" class="card project project-tile" data-project-kind="${escapeHTML(p.id)}" data-action="open:${escapeHTML(p.id)}" aria-label="Open ${escapeHTML(p.name)}">
    <span class="tile-top"><span class="emoji" aria-hidden="true">${escapeHTML(p.icon)}</span><span class="k-ring" style="--value:${pct(p)}%">${pct(p)}%</span></span>
    <span class="project-title">${escapeHTML(p.name)}</span>
    <span class="project-meta">${progressLabel(p,detailed)}</span><span class="tile-streak">🔥 ${streakStats(p).current} day streak</span>
    ${detailed?`<span class="progress" aria-hidden="true"><span style="width:${pct(p)}%"></span></span><span class="project-next">Next: ${escapeHTML(p.next||'Choose your next task')}</span>`:''}
  </button>`).join('')+`<button type="button" class="card project project-tile add-project-tile" data-action="create"><span class="add-symbol" aria-hidden="true">+</span><span class="project-title">Add project</span></button>`;
}
// Daily priorities are separate from project completion and are scoped to the user's profile.
function focusDate(now=new Date()){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 return ['year','month','day'].map(k=>parts.find(p=>p.type===k).value).join('-');
}
// Streaks are calendar-day activity, independent of completion percentages.
const streakShift=(day,offset)=>new Date(Date.parse(day+'T00:00:00Z')+offset*86400000).toISOString().slice(0,10);
function streakStats(p,today=focusDate()){
 const dates=[...new Set(Array.isArray(p.streakDays)?p.streakDays:[])].filter(d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(Date.parse(d)).toISOString().slice(0,10)===d&&d<=today).sort();
 const frozen=new Set(),limit=p.id==='career'?6:0;
 let longest=0,run=0,prev=null;
 function protect(end){
  if(!prev)return false;
  const gap=(Date.parse(end)-Date.parse(prev))/86400000-1;
  if(gap>limit)return false;
  for(let i=1;i<=gap;i++)frozen.add(streakShift(prev,i));
  return true;
 }
 for(const d of dates){run=protect(d)?run+1:1;longest=Math.max(longest,run);prev=d}
 const logged=prev===today,active=logged||protect(today);
 return {current:active?run:0,longest,total:dates.length,logged,dates,frozen};
}
function logStreak(p,day=focusDate()){
 if(!p||day>focusDate()||!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(Date.parse(day)))return false;
 const days=Array.isArray(p.streakDays)?p.streakDays:[];
 if(days.includes(day))return false;
 p.streakDays=[...days,day];return true;
}
// Existing saved streak dates are preserved. New workspaces do not inherit historical activity.
function recoveredHistoryPanel(p){return ''}
// Monthly, read-only activity view. Missing dates are not treated as freezes.
function streakMonth(p,month,today=focusDate()){
 const [year,num]=month.split('-').map(Number),first=new Date(Date.UTC(year,num-1,1)),last=new Date(Date.UTC(year,num,0)).getUTCDate();
 const stats=streakStats(p,today),logged=new Set(stats.dates),offset=first.getUTCDay(),cells=[];
 for(let i=0;i<offset;i++)cells.push(null);
 for(let day=1;day<=last;day++){
  const date=month+'-'+String(day).padStart(2,'0'),active=logged.has(date);
  cells.push({day,date,active,frozen:stats.frozen.has(date),future:date>today,today:date===today,previous:active&&logged.has(streakShift(date,-1))&&day>1&&((offset+day-1)%7!==0),next:active&&logged.has(streakShift(date,1))&&day<last&&((offset+day-1)%7!==6)});
 }
 while(cells.length%7)cells.push(null);
 return {title:new Intl.DateTimeFormat('en-IN',{month:'long',year:'numeric',timeZone:'UTC'}).format(first),cells,total:cells.filter(c=>c?.active).length};
}
function shiftStreakMonth(month,delta){const [y,m]=month.split('-').map(Number);return new Date(Date.UTC(y,m-1+delta,1)).toISOString().slice(0,7);}
function streakCalendarGrid(p,month,today=focusDate()){
 const data=streakMonth(p,month,today);
 return `<div class="streak-cal-weekdays" aria-hidden="true">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=>'<span>'+d+'</span>').join('')}</div><div class="streak-cal-grid" aria-label="${data.title} activity">${data.cells.map(c=>!c?'<span class="streak-cal-empty" aria-hidden="true"></span>':`<div class="streak-cal-day${c.frozen?' frozen':''}${c.active?' active':''}${c.future?' future':''}${c.today?' today':''}${c.previous?' run-prev':''}${c.next?' run-next':''}" aria-label="${c.date}: ${c.active?'Activity logged':c.frozen?'Streak freeze':c.future?'Future day':'No activity recorded'}${c.today?', today':''}" title="${c.date}: ${c.active?'Activity logged':c.frozen?'Streak freeze':c.future?'Future day':'No activity recorded'}"><span class="streak-cal-number">${c.day}</span><span class="streak-cal-mark" aria-hidden="true">${c.active?'🔥':c.frozen?'🧊':c.future?'':'·'}</span></div>`).join('')}</div><div class="streak-cal-total"><span>Monthly activity</span><strong>${data.total} / ${data.cells.filter(Boolean).length} days</strong><div class="streak-month-meter" role="progressbar" aria-valuemin="0" aria-valuemax="${data.cells.filter(Boolean).length}" aria-valuenow="${data.total}" aria-label="Active days this month"><span style="width:${100*data.total/data.cells.filter(Boolean).length}%"></span></div></div>`;
}
function openStreakCalendar(p,trigger){
 if(!p)return;
 const old=document.querySelector('#streakCalendarDialog');if(old){old.close();old.remove();}
 const dialog=document.createElement('dialog');dialog.id='streakCalendarDialog';dialog.className='streak-calendar-dialog';dialog.setAttribute('aria-labelledby','streakCalendarTitle');
 const today=focusDate(),maxMonth=today.slice(0,7);let month=maxMonth;
 const st=streakStats(p,today);
 dialog.innerHTML=`<div class="streak-calendar-inner"><header class="streak-cal-header"><div><h2 id="streakCalendarTitle">Streak Check</h2><p class="muted">${escapeHTML(p.name)}</p></div><button type="button" class="secondary streak-cal-close" aria-label="Close calendar">×</button></header><div class="streak-cal-summary"><div class="streak-current"><span class="streak-hero-flame" aria-hidden="true">🔥</span><div><span class="streak-hero-label">Current streak</span><strong>${st.current}<small> ${st.current===1?'day':'days'}</small></strong></div></div><div class="streak-best"><span>Personal best</span><strong>${st.longest} <small>days</small></strong><span>${st.total} active days overall</span></div></div><div class="streak-cal-nav"><button type="button" class="secondary" data-cal-step="-1" aria-label="Previous month">‹</button><strong data-cal-month aria-live="polite"></strong><button type="button" class="secondary" data-cal-step="1" aria-label="Next month">›</button></div><div data-cal-body></div><div class="streak-cal-legend"><span>🔥 Active day</span>${p.id==='career'?'<span>🧊 Streak freeze</span>':''}<span>· No activity recorded</span><span class="streak-cal-today-key">Today</span></div><button type="button" class="secondary streak-cal-current">Back to current month</button></div>`;
 document.body.append(dialog);
 const render=()=>{dialog.querySelector('[data-cal-month]').textContent=streakMonth(p,month,today).title;dialog.querySelector('[data-cal-body]').innerHTML=streakCalendarGrid(p,month,today);dialog.querySelector('[data-cal-step="1"]').disabled=month>=maxMonth;dialog.querySelector('[data-cal-step="-1"]').disabled=month<='1900-01';dialog.querySelector('.streak-cal-current').disabled=month===maxMonth;};
 dialog.querySelectorAll('[data-cal-step]').forEach(b=>b.onclick=()=>{const next=shiftStreakMonth(month,Number(b.dataset.calStep));if(next<=maxMonth&&next>='1900-01'){month=next;render();}});
 dialog.querySelector('.streak-cal-current').onclick=()=>{month=maxMonth;render();};
 dialog.querySelector('.streak-cal-close').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{dialog.remove();if(trigger?.isConnected)trigger.focus();},{once:true});
 render();dialog.showModal();dialog.querySelector('.streak-cal-close').focus();
}
function streakPanel(p){
 const today=focusDate(),st=streakStats(p,today);
 return `<section class="section card streak-card" data-streak-panel><div class="streak-head"><div><h2>Project streak</h2><p class="muted">${p.id==='career'?'Up to 6 missed days freeze your streak. A week resets it.':'One check-in per day · India time'}</p></div><div class="streak-head-actions"><button type="button" class="secondary streak-calendar-btn" data-action="calendar:${escapeHTML(p.id)}" aria-label="Open Streak Check" title="Streak Check"><span aria-hidden="true">🔥</span><span>Streak Check</span></button><button type="button" class="secondary streak-log" data-action="streak:${escapeHTML(p.id)}" ${st.logged?'disabled':''}>${st.logged?'✓ Logged today':'Log today’s progress'}</button></div></div><div class="streak-stats"><div><span>Current streak</span><strong>🔥 ${st.current} <small>days</small></strong></div><div><span>Longest streak</span><strong>${st.longest} <small>days</small></strong></div><div><span>Active days</span><strong>${st.total}</strong></div></div><div class="streak-week" aria-label="Last seven days">${Array.from({length:7},(_,i)=>{const day=streakShift(today,i-6),checked=st.dates.includes(day),frozen=st.frozen.has(day);return `<div class="streak-day ${checked?'is-checked':frozen?'is-frozen':''}" title="${day}: ${checked?'Logged':frozen?'Streak freeze':'Not logged'}"><span>${new Intl.DateTimeFormat('en-IN',{weekday:'short',timeZone:'UTC'}).format(new Date(day))}</span><b aria-label="${day}: ${checked?'Logged':frozen?'Streak freeze':'Not logged'}">${checked?'✓':frozen?'🧊':'·'}</b></div>`}).join('')}</div>${recoveredHistoryPanel(p)}</section>`;
}
function refreshStreakPanel(p){const el=document.querySelector('[data-streak-panel]');if(el)el.outerHTML=streakPanel(p);}
window.nnpStreak={panel:streakPanel,log:logStreak,refresh:refreshStreakPanel};
function focusDateLabel(){return new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date())}
function focusEntries(date=focusDate()){
 const saved=db.profile.focusDays?.[date];return Array.isArray(saved)?saved:[];
}
function writeFocus(entries,date=focusDate()){
 db.profile.focusDays||={};db.profile.focusDays[date]=entries;save();
}
function focusPanel(full=false){
 const date=focusDate(),items=focusEntries(date),done=items.filter(x=>x.done).length;
 return `<section class="card focus-priorities" data-focus-day="${date}"><div class="focus-heading"><h2>Today's priorities</h2><span class="focus-count" id="focusCount">${done}/${items.length} complete</span></div>
 <div class="progress focus-progress"><div style="width:${items.length?Math.round(done/items.length*100):0}%"></div></div>
 <div class="focus-items">${items.map(t=>`<div class="focus-item" data-project-kind="${escapeHTML(t.projectId)}"><label><input type="checkbox" data-focus-id="${escapeHTML(t.id)}" ${t.done?'checked':''}><span><strong>${escapeHTML(t.text)}</strong>${get(t.projectId)?'<small>'+escapeHTML(get(t.projectId).name)+'</small>':''}</span></label>${get(t.projectId)?button('Open','open:'+escapeHTML(t.projectId)):''}${full?`<button class="secondary" type="button" data-focus-edit="${escapeHTML(t.id)}">Edit</button><button class="secondary" type="button" data-focus-remove="${escapeHTML(t.id)}">Delete</button>`:''}</div>`).join('')||'<p class="muted">No priorities planned for today.</p>'}</div>
 ${full?`<form id="focusAdd" class="focus-form"><label><span id="focusLabel">New priority</span><input id="focusText" maxlength="240" placeholder="What do you want to accomplish?" required></label><label>Project<select id="focusProject"><option value="">Personal / general</option>${db.projects.map(p=>`<option value="${escapeHTML(p.id)}">${escapeHTML(p.name)}</option>`).join('')}</select></label><div class="focus-controls"><button class="primary" id="focusSubmit" type="submit">Add priority</button><button type="button" class="secondary" id="focusCancel" hidden>Cancel</button></div></form><p class="hint">Your list starts empty at midnight (India time). Past check-ins stay in your workspace. Checking a priority leaves project progress unchanged.</p>`:'<div class="focus-bottom">'+button(items.length?'Manage priorities':'Add a priority','today')+'</div>'}</section>`;
}
function bindFocus(){
 const date=focusDate(),rerender=()=>current==='today'?todayPage():home();
 document.querySelectorAll('[data-focus-id]').forEach(el=>el.onchange=()=>{
  if(date!==focusDate())return rerender();
  const items=structuredClone(focusEntries(date));const item=items.find(x=>x.id===el.dataset.focusId);if(!item)return;item.done=el.checked;writeFocus(items,date);
  const done=items.filter(x=>x.done).length;const counter=$('#focusCount');if(counter)counter.textContent=done+'/'+items.length+' complete';const bar=$('.focus-progress div');if(bar)bar.style.width=(items.length?Math.round(done/items.length*100):0)+'%';
 });
 const form=$('#focusAdd');
 if(!form)return;
 const input=$('#focusText'),project=$('#focusProject');
 let editing=null;
 function clearEditor(){
  editing=null;input.value='';project.value='';
  $('#focusLabel').textContent='New priority';
  $('#focusSubmit').textContent='Add priority';$('#focusCancel').hidden=true;
 }
 $('#focusCancel').onclick=()=>{clearEditor();input.focus()};
 document.querySelectorAll('[data-focus-edit]').forEach(el=>el.onclick=()=>{
  if(date!==focusDate())return rerender();
  const item=focusEntries(date).find(x=>x.id===el.dataset.focusEdit);
  if(!item)return;
  editing=item.id;input.value=item.text;project.value=item.projectId||'';
  $('#focusLabel').textContent='Edit priority';
  $('#focusSubmit').textContent='Save changes';$('#focusCancel').hidden=false;
  input.focus();form.scrollIntoView({block:'nearest'});
 });
 document.querySelectorAll('[data-focus-remove]').forEach(el=>el.onclick=()=>{
  if(date!==focusDate())return rerender();
  const items=focusEntries(date);
  const item=items.find(x=>x.id===el.dataset.focusRemove);
  if(item&&confirm('Delete “'+item.text+'” from today’s priorities?')){
   writeFocus(items.filter(x=>x.id!==item.id),date);rerender();
  }
 });
 form.onsubmit=e=>{
  e.preventDefault();
  if(date!==focusDate())return rerender();
  const text=input.value.trim();if(!text){input.focus();return}
  const items=structuredClone(focusEntries(date));
  if(editing!==null){
   const item=items.find(x=>x.id===editing);
   if(!item)return rerender();
   item.text=text;item.projectId=project.value;
  }else{
   if(items.length>=30){alert('You have 30 priorities today. Remove one before adding another.');return}
   items.push({id:uid(),text,projectId:project.value,done:false});
  }
  writeFocus(items,date);rerender();
 };
}
function refreshPriorityDay(){
 if(workspaceLocked||!['today','home'].includes(current))return;
 const day=$('[data-focus-day]')?.dataset.focusDay;
 if(day&&day!==focusDate())current==='today'?todayPage():home();
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshPriorityDay()});
window.addEventListener('pageshow',refreshPriorityDay);
function schedulePriorityReset(){
 const midnight=Date.parse(streakShift(focusDate(),1)+'T00:00:00+05:30');
 setTimeout(()=>{refreshPriorityDay();schedulePriorityReset()},Math.max(100,midnight-Date.now()+50));
}
schedulePriorityReset();
function greeting(){const hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'numeric',hourCycle:'h23'}).format(new Date()));return hour<12?'Good morning':hour<17?'Good afternoon':'Good evening'}
function kSummary(p){
 if(!p)return '';
 const st=streakStats(p),today=focusDate();
 const days=Array.from({length:7},(_,i)=>{
 const d=streakShift(today,i-6);
 return `<span title="${d}">${new Date(d).toLocaleDateString('en-IN',{weekday:'short',timeZone:'UTC'})}<b>${st.dates.includes(d)?'🔥':st.frozen.has(d)?'🧊':'·'}</b></span>`
 }).join('');
 return `<section class="card k-summary" data-project-kind="${escapeHTML(p.id)}"><div class="focus-heading"><h2>Streak Check</h2>${button('Calendar ↗','calendar:'+p.id)}</div><p>${escapeHTML(p.name)} · ${st.current} day streak</p><div class="k-days">${days}</div><h3>Up next</h3>${db.projects.filter(x=>x.next).slice(0,3).map(x=>`<button class="k-next" data-project-kind="${escapeHTML(x.id)}" data-action="open:${escapeHTML(x.id)}"><small>${escapeHTML(x.name)}</small>${escapeHTML(x.next)}</button>`).join('')}</section>`;
}
function home(){current='home';const name=db.profile.name?.trim().split(/\s+/)[0];header(greeting()+(name?', '+name+'.':'.'),focusDateLabel());const last=get(db.last);
 $('#content').innerHTML=`<div class="focus-dashboard"><section class="focus-resume"><canvas aria-hidden="true"></canvas><p class="focus-kicker">Continue where you left off</p><h2>${last?escapeHTML(last.name):'Start your next project'}</h2>${last?`<p class="focus-next">${escapeHTML(last.next||'Choose your next step')}</p><p class="focus-last">Last opened ${last.last?escapeHTML(new Date(last.last).toLocaleString()):'recently'}</p><div class="actions">${button('Resume project','open:'+last.id)}${button('Catch me up','catch:'+last.id)}</div>`:`<p>Open a project to start tracking your progress.</p><div class="actions">${button('View projects','projects')}</div>`}</section><section class="section focus-projects"><div class="focus-heading"><h2>My Projects</h2>${button('View all','projects')}</div><div class="grid">${projectTiles(true)}</div></section><div class="k-bottom">${focusPanel()}${kSummary(last||db.projects[0])}</div></div>`;window.paintKintsugi();
 bindFocus();
}
function todayPage(){
 current='today';header('Today',focusDateLabel());const saved=Object.entries(db.profile.focusDays||{}).filter(([date,items])=>date!==focusDate()&&Array.isArray(items)).sort(([a],[b])=>b.localeCompare(a)).slice(0,7);
 $('#content').innerHTML=focusPanel(true)+`<section class="section card"><h2>Recent daily check-ins</h2>${saved.map(([date,items])=>`<div class="focus-day-history"><span>${escapeHTML(date)}</span><strong>${items.filter(x=>x.done).length}/${items.length} complete</strong></div>`).join('')||'<p class="muted">Past daily check-ins will appear here.</p>'}</section>`;bindFocus();
}
function activityPage(){
 current='activity';header('Activity','Your recent project history');
 const ordered=[...db.projects].sort((a,b)=>(Date.parse(b.last)||0)-(Date.parse(a.last)||0));
 $('#content').innerHTML=`<div class="activity-grid">${ordered.map(p=>`<section class="card activity-project"><div class="focus-heading"><h2>${escapeHTML(p.icon)} ${escapeHTML(p.name)}</h2>${button('Open','open:'+escapeHTML(p.id))}</div><p class="muted">${p.last?'Last opened '+escapeHTML(new Date(p.last).toLocaleString()):'Not opened yet'}</p><p><strong>Next:</strong> ${escapeHTML(p.next||'Choose your next step')}</p><div class="activity-history">${p.history.slice(0,8).map(h=>`<p>${escapeHTML(h)}</p>`).join('')||'<p class="muted">No session history yet.</p>'}</div>${button('Catch me up','catch:'+escapeHTML(p.id))}</section>`).join('')}</div>`;
}
function projects(){
  current='projects';header('Projects','Manage your ongoing projects and tasks.');
  $('#content').innerHTML=`<section class="section"><div class="grid">${projectTiles(true)}</div></section>`;
}
function learningURL(p){
 try{const u=new URL(p.learningUrl||'https://chatgpt.com/');if(u.protocol==='https:'&&u.hostname==='chatgpt.com')return u.href}catch{}
 return 'https://chatgpt.com/';
}
// A launch timer measures elapsed time, never activity in the ChatGPT tab.
const studyDelay=300000;
const studyKey=()=> 'nnp-study-v1:'+ (window.nnpSync?.account()||'local');
let studyFallback=new Map();
function readStudy(){
 const key=studyKey();
 try{return studyFallback.get(key)||Number(localStorage.getItem(key))||0}catch{return studyFallback.get(key)||0}
}
function writeStudy(start){
 const key=studyKey();
 if(start)studyFallback.set(key,start);else studyFallback.delete(key);
 try{if(start)localStorage.setItem(key,String(start));else localStorage.removeItem(key);studyFallback.delete(key)}catch{}
}
function studyTick(now=Date.now()){
 if(workspaceLocked)return;
 const p=get('career');if(!p)return;
 const start=readStudy(),today=focusDate(new Date(now)),logged=p.streakDays?.includes(today);
 let running=!!start;
 if(start&&(logged||start>now||focusDate(new Date(start))!==today)){writeStudy(0);running=false}
 if(running&&now-start>=studyDelay){
  if(window.nnpSync?.account()&&!window.nnpSync.isReady())return;
  if(logStreak(p,today)){
   p.history.unshift(today+' — Five-minute learning timer completed');
   save();
   if(current==='career')refreshStreakPanel(p);
   else if(current==='home')home();else if(current==='projects')projects();
  }
  writeStudy(0);running=false;
 }
 const label=$('#studyStatus'),cancel=$('#cancelStudy');
 if(!label||!cancel)return;
 const left=Math.max(0,Math.ceil((studyDelay-now+start)/1000));
 const msg=p.streakDays?.includes(today)?'🔥 Logged today':running?'Time to check-in · '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):'';
 if(label.textContent!==msg)label.textContent=msg;
 cancel.hidden=!running;
}
document.addEventListener('click',e=>{
 if(workspaceLocked)return;
 if(e.target.closest('#setLearningUrl')){
  const p=get('career');if(!p)return;
  const value=prompt('Paste your ChatGPT project URL (https://chatgpt.com/...)',learningURL(p));
  if(value===null)return;
  try{const u=new URL(value.trim());if(u.protocol!=='https:'||u.hostname!=='chatgpt.com')throw Error();p.learningUrl=u.href;save();open(p.id)}
  catch{alert('Enter a valid https://chatgpt.com/ project URL.')}
  return;
 }
 if(e.target.closest('.learning-launch-button')){
  studyTick();
  if(!readStudy()&&!get('career')?.streakDays?.includes(focusDate()))writeStudy(Date.now());
  studyTick();
 }else if(e.target.closest('#cancelStudy')){writeStudy(0);studyTick()}
});
setInterval(()=>studyTick(),1000);
window.addEventListener('pageshow',()=>studyTick());
document.addEventListener('visibilitychange',()=>{if(!document.hidden){studyTick()}});
function learningLaunch(p){
 if(p.id!=='career')return '';
 if(p.roadmap&&(!topicTests.finished(p)&&!topicTests.next(p)||topicTests.needsTest(topicTests.next(p)))){
  return '<section class="section card learning-launch"><div><h2>'+escapeHTML(topicTests.step(p))+'</h2><p class="muted">Complete the required work before starting another lesson.</p></div><button type="button" class="primary" data-review-test>View tests and tasks</button></section>';
 }
 const platform=globalThis.navigator?.userAgentData?.platform||globalThis.navigator?.platform||globalThis.navigator?.userAgent||'';
 const isWindows=/^Win/i.test(platform)||/Windows NT/i.test(platform);
 const projectUrl=escapeHTML(learningURL(p));
 const launchButton=isWindows
  ? `<a class="learning-launch-button" href="codex://">Resume Learning</a><a class="learning-launch-button" href="${projectUrl}" target="_blank" rel="noopener noreferrer">Open saved project in browser</a>`
  : `<a class="learning-launch-button" href="${projectUrl}" target="_blank" rel="noopener noreferrer">Resume Learning</a>`;
 const platformHint=isWindows?'<p class="muted">Resume Learning opens the desktop app. Select your learning project there, or use the browser link.</p>':'';
 return `<section class="section card learning-launch"><div><h2>Continue learning in ChatGPT</h2><p class="muted">Five minutes after launch, today counts once. Time outside the app counts too.</p>${platformHint}<div id="studyStatus" role="status"></div><button type="button" class="secondary" id="cancelStudy" hidden>Cancel timer</button></div>${launchButton}<button type="button" class="secondary" id="setLearningUrl">Set ChatGPT project link</button></section>`;
}
function open(id,refreshOnly=false,overview=false){const p=get(id);if(!p)return;current=id;if(!refreshOnly){db.last=id;p.last=new Date().toISOString();save()}header(p.icon+' '+p.name,'Your project workspace');
if(p.kind==='writer'&&!overview){
 p.stories??=[];
 story(restoring?.story||p.lastStory||p.stories[0]?.id);return
}
if(p.kind==='lifestyle'){window.nnpLifestyle.render(p,$('#content'),save,{reset:true,resume:restoring});return;}
$('#content').innerHTML=`<div class="actions">${button('← Home','home')}${button('Catch me up','catch:'+id)}${button('End session','end')}</div>${learningLaunch(p)}${streakPanel(p)}<section class="section two"><div class="card"><h3>${p.roadmap?'Roadmap progress':'Progress'}</h3><div class="stat">${pct(p)}%</div><div class="progress"><div style="width:${pct(p)}%"></div></div></div><div class="card"><h3>Next step</h3><input id="next" ${topicTests.next(p)?'readonly':''} value="${escapeHTML((p.roadmap?topicTests.step(p):p.next))}" ></div></section>${p.id==='career'?'<section class="section card"><h2>ChatGPT sync</h2><p id="chatgptSyncStatus" class="muted">Loading connection…</p><div id="chatgptSyncActions" class="actions"></div></section>':''}${pythonPractice.section(p)}${topicTests.accuracy(p)}${roadmapDetails(p)}${topicTests.panel(p)}<section class="section card"><h2>Tasks</h2>${topicTests.tasks(p)}<form id="addTask"  class="actions"><input id="taskText" placeholder="Add a task" required><button class="primary">Add</button></form></section><section class="section card"><h2>Overview notes</h2><textarea id="notes" placeholder="Important things to remember...">${escapeHTML(p.notes)}</textarea><p class="hint">Saved on this device; cloud sync runs when connected.</p></section>${p.kind==='writer'?`<section class="section card"><h2>Stories</h2>${(p.stories||[]).map(s=>`<div class="storyline"><strong>${escapeHTML(s.title)}</strong>${button('Open editor','story:'+s.id)}</div>`).join('')}${button('＋ New story','newStory')}</section>`:''}<section class="section card"><h2>Activity history</h2>${p.history.map(h=>`<p class="small">${escapeHTML(h)}</p>`).join('')||'<p class="muted">No saved sessions yet.</p>'}</section>`;
pythonPractice.bind(p);topicTests.bind(p);$('#next').oninput=e=>{p.next=e.target.value;save()};$('#notes').oninput=e=>{p.notes=e.target.value;save()};$('#addTask').onsubmit=e=>{e.preventDefault();p.tasks.push({id:uid(),text:$('#taskText').value,done:false,...(p.roadmap?{pythonTask:!topicTests.finished(p)}:{})});save();open(id)};document.querySelectorAll('[data-task]').forEach(e=>e.onchange=()=>{if(e.disabled)return;p.tasks.find(t=>t.id===e.dataset.task).done=e.checked;if(e.checked)logStreak(p);if(p.roadmap)p.next=topicTests.step(p);save();open(id)});window.nnpChatGPT?.render()}
function catchup(id){const p=get(id);if(p?.kind==='lifestyle'){open(id);return;}current='catch';catchProject=id;header('Catch me up','Restart after any break');$('#content').innerHTML=`<section class="section card"><h2>${escapeHTML(p.name)}</h2><p>Last opened: ${p.last?new Date(p.last).toLocaleString():'Never'}</p><p><strong>Next:</strong> ${escapeHTML(p.next)}</p><h3>Overview notes</h3><p style="white-space:pre-wrap">${escapeHTML(p.notes)}</p>${p.roadmap?`<h3>ChatGPT learning checkpoint</h3><p>${escapeHTML(p.roadmap.practiceNote)}</p>`:""}<h3>Completed</h3>${p.tasks.filter(t=>t.done).map(t=>`<p>✓ ${escapeHTML(t.text)}</p>`).join('')||'<p>None yet</p>'}<h3>Remaining</h3>${p.tasks.filter(t=>!t.done).map(t=>`<p>○ ${escapeHTML(t.text)}</p>`).join('')||'<p>None yet</p>'}<h3>Previous sessions</h3>${p.history.map(h=>`<p>${escapeHTML(h)}</p>`).join('')||'<p>None yet</p>'}${button('Resume','open:'+id)}</section>`}
function avatarMarkup(){
  const photo=String(db.profile.photo||'');
  if(/^data:image\/(?:png|jpe?g|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/i.test(photo))return `<img src="${photo}" alt="Profile photo">`;
  const initials=String(db.profile.name||'').trim().split(/\s+/).filter(Boolean).slice(0,2).map(n=>n[0]).join('').toUpperCase();
  return `<span aria-hidden="true">${escapeHTML(initials||'◯')}</span>`;
}
function refreshAvatar(){$('#profileShortcut').innerHTML=avatarMarkup();refreshBrandPhoto()}
function refreshBrandPhoto(){
 const img=$('#brandPhoto');if(!img)return;
 const photo=String(db.profile.brandPhoto||'');
 const src=/^data:image\/(?:png|jpe?g|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/i.test(photo)?photo:'assets/heart-fire-192.png';
 if(img.getAttribute('src')!==src)img.src=src;
}
async function setBrandPhoto(file){
 if(!file||workspaceLocked)return;
 if(file.size>10000000||!/^image\/(png|jpeg|webp|gif|avif)$/.test(file.type)){alert('Choose a PNG, JPG, WebP, GIF or AVIF photo under 10 MB.');return}
 const owner=db.profile,account=window.nnpSync?.account();
 const objectUrl=URL.createObjectURL(file);
 try{
  const img=new Image();img.src=objectUrl;await img.decode();
  const canvas=document.createElement('canvas'),size=256;
  canvas.width=size;canvas.height=size;const ctx=canvas.getContext('2d');
  const edge=Math.min(img.naturalWidth,img.naturalHeight);
  ctx.fillStyle='#222';ctx.fillRect(0,0,size,size);
  ctx.drawImage(img,(img.naturalWidth-edge)/2,(img.naturalHeight-edge)/2,edge,edge,0,0,size,size);
  if(workspaceLocked||db.profile!==owner||window.nnpSync?.account()!==account){alert('Workspace changed. Choose the photo again.');return}
  db.profile.brandPhoto=canvas.toDataURL('image/jpeg',.88);save();refreshBrandPhoto();
 }catch{alert('This photo could not be loaded. Try a different image.')}
 finally{URL.revokeObjectURL(objectUrl)}
}

function profileRow(cssIcon,title,sub,action){
  return `<button type="button" class="profile-row" data-action="${action}"><span class="profile-row-icon" aria-hidden="true">${cssIcon}</span><span class="profile-row-copy"><strong>${title}</strong><small>${sub}</small></span><span class="profile-chevron" aria-hidden="true">›</span></button>`;
}
function profile(){
  current='profile';header('Profile','Your personal workspace');
  $('#content').innerHTML=`<div class="profile-page">
    <section class="profile-identity" aria-label="Profile information">
      <button class="identity-photo" type="button" data-action="editProfile" aria-label="Edit profile photo">${avatarMarkup()}<span class="photo-edit" aria-hidden="true">✎</span></button>
      <h2>${escapeHTML(db.profile.name||'Your profile')}</h2>
      <p>${escapeHTML(db.profile.email||'Add your email address')}</p>
    </section>
    <section class="card sync-panel" id="syncPanel" aria-label="Cloud synchronization"></section>
    <section class="profile-settings" aria-label="Profile actions">
      ${profileRow('✎','Edit profile','Name, email and photo','editProfile')}
      ${profileRow('◉','Application photo',db.profile.brandPhoto?'Change or reset your sidebar photo':'Choose a custom sidebar photo','brandPhoto')}
      ${profileRow('↓','Export backup','Save a copy of your projects','export')}
      ${profileRow('↑','Import backup','Restore from a backup file','import')}
    </section>
    <button type="button" class="profile-signout" data-action="logout">Sign out of workspace</button>
    <p class="profile-note">Your cloud account and saved progress remain available after signing out.</p>
    <input type="file" accept=".json,application/json" id="backup" hidden>
  </div>`;
  window.nnpSync?.render();
  $('#backup').onchange=e=>{
    const f=e.target.files[0];if(!f)return;
    const r=new FileReader();
    r.onload=()=>{try{const x=JSON.parse(r.result);if(!Array.isArray(x.projects)||!x.profile)throw Error();
      if(confirm('Replace current data with backup?')){db=x;migrateProjectNames(db);upgradeCourse(db);window.nnpLifestyle.ensure(db);save();navigate('home')}
    }catch{alert('Invalid backup')}};
    r.readAsText(f)
  };
}
function editProfile(){
  current='profile';header('Edit profile','Update your personal details');
  let pendingPhoto=db.profile.photo||'';
  $('#content').innerHTML=`<div class="profile-page"><form class="card profile-edit-form stack" id="profileForm">
    <div class="edit-profile-photo" id="editPhotoPreview">${avatarMarkup()}</div>
    <label>Profile photo<input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" id="photo"></label>
    <button class="secondary" type="button" id="removePhoto">Remove photo</button>
    <label>Name<input id="name" autocomplete="name" value="${escapeHTML(db.profile.name)}" placeholder="Your name"></label>
    <label>Email<input id="email" type="email" autocomplete="email" value="${escapeHTML(db.profile.email)}" placeholder="Your email"></label>
    <div class="actions"><button class="primary" type="submit">Save changes</button><button type="button" class="secondary" data-action="profile">Cancel</button></div>
  </form></div>`;
  const photoField=$('#photo'),form=$('#profileForm');
  let reading=false;
  photoField.onchange=e=>{
    const f=e.target.files[0];if(!f)return;
    if(f.size>1000000||!/^image\/(png|jpeg|webp|gif|avif)$/.test(f.type)){alert('Choose a PNG, JPG, WebP, GIF or AVIF image under 1 MB.');photoField.value='';return}
    const r=new FileReader();reading=true;
    r.onload=()=>{
      const img=new Image();
      img.onload=()=>{try{
        const scale=Math.min(1,512/Math.max(img.width,img.height)),canvas=document.createElement('canvas');
        canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
        const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
        pendingPhoto=canvas.toDataURL('image/jpeg',.84);
        const preview=$('#editPhotoPreview');if(preview)preview.innerHTML=`<img src="${escapeHTML(pendingPhoto)}" alt="Profile photo preview">`;
      }catch(e){alert('Could not process the image')}finally{reading=false}};
      img.onerror=()=>{reading=false;alert('Could not process the image')};img.src=r.result;
    };
    r.onerror=()=>{reading=false;alert('Unable to read this image')};r.readAsDataURL(f)
  };
  $('#removePhoto').onclick=()=>{pendingPhoto='';photoField.value='';$('#editPhotoPreview').textContent='◯'};
  form.onsubmit=e=>{e.preventDefault();if(reading)return;db.profile.name=$('#name').value.trim();db.profile.email=$('#email').value.trim();db.profile.photo=pendingPhoto;save();profile()};
}
function lockWorkspace(){
  workspaceLocked=true;try{sessionStorage.setItem('nnp-locked','yes')}catch(e){}
  current='locked';header('Workspace signed out','Your projects are saved on this device');
  document.body.classList.add('workspace-locked');
  $('#content').innerHTML=`<section class="card lock-card"><h2>Welcome back</h2><p>Open your local workspace to continue.</p>${button('Open workspace','unlock')}<p class="hint">This is a local screen lock, not account authentication.</p></section>`;
}
function unlockWorkspace(){
  workspaceLocked=false;try{sessionStorage.removeItem('nnp-locked')}catch(e){}
  document.body.classList.remove('workspace-locked');navigate('home');
}
function promptForm(title,fields,callback){const values=fields.map(f=>prompt(f.label,f.default||''));if(values.some(v=>v===null))return;callback(values)}
function newStory(){
 const p=get(current),title=prompt('What is your story called?')?.trim();
 if(!title)return;
 const s={id:uid(),title,genre:'',characters:[],body:'',treatment:''};
 p.stories.push(s);save();story(s.id)
}
function story(id){
 const p=db.projects.find(project=>project.kind==='writer'&&project.stories?.some(s=>s.id===id))||get(current);
 const s=p.stories.find(item=>item.id===id)||p.stories[0]||{id:uid(),title:'My Project',genre:'Film & TV',characters:[],body:''};
 current=p.id;currentStory=s.id;
 if(!restoring&&p.stories.includes(s)&&p.lastStory!==s.id){p.lastStory=s.id;save()}
 window.writerStudio($('#content'),p,s,()=>{
  if(!p.stories.includes(s))p.stories.push(s);
  p.lastStory=s.id;
  if(s.body.trim()||s.treatment?.trim())logStreak(p);
  save()
 },()=>open(p.id,true,true),restoring?.pane)
}
document.addEventListener('click',e=>{const a=e.target.closest('[data-action]');if(!a)return;const [cmd,id]=a.dataset.action.split(':');if(workspaceLocked){if(cmd==='unlock')unlockWorkspace();return}if(cmd==='editProfile')editProfile();if(cmd==='brandPhoto'){if(db.profile.brandPhoto&&confirm('Reset to the default application icon? Choose Cancel to upload a new photo.')){delete db.profile.brandPhoto;save();refreshBrandPhoto();profile()}else $('#brandPhotoFile').click();}if(cmd==='importGenAi')importGenAi();if(cmd==='home')navigate('home');if(cmd==='today')navigate('today');if(cmd==='projects')navigate('projects');if(cmd==='open')open(id);if(cmd==='catch')catchup(id);if(cmd==='profile')profile();if(cmd==='create')promptForm('New project',[{label:'Project name'}],([name])=>{if(!name.trim())return;db.projects.push({id:uid(),name,icon:'🚀',kind:'general',tasks:[],notes:'',next:'Plan first task',history:[]});save();if(current==='projects')projects();else home()});if(cmd==='calendar')openStreakCalendar(get(id),a);if(cmd==='streak'){const p=get(id);if(p&&logStreak(p)){save();refreshStreakPanel(p)}}if(cmd==='end')promptForm('End session',[{label:'What did you complete today?'},{label:'What should you do next?',default:get(current).next}],([done,next])=>{const p=get(current);p.history.unshift(new Date().toLocaleString()+' — '+(done||'Session ended'));p.next=next;if(done.trim())logStreak(p);save();open(p.id)});if(cmd==='newStory')newStory();if(cmd==='story')story(id);if(cmd==='addCharacter'){const p=get(current),s=p.stories.find(s=>s.id===currentStory);const name=prompt('Character name');if(name?.trim()){s.characters.push(name.trim());save();story(s.id)}}if(cmd==='export'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}));a.download='my-work-space-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}if(cmd==='import')$('#backup').click();if(cmd==='logout'){if(window.nnpSync?.isConnected()){window.nnpSync.signOut()}else if(confirm('Sign out of this local workspace? Your ChatGPT account stays signed in.'))lockWorkspace()}});
const mobileMenu=window.matchMedia('(max-width:760px)');
function setMenu(open,restoreFocus=false){
  const show=Boolean(open && mobileMenu.matches && !workspaceLocked);
  $('#sidebar').classList.toggle('open',show);
  $('#menuBtn').setAttribute('aria-expanded',String(show));
  $('#menuBtn').setAttribute('aria-label',show?'Close navigation':'Open navigation');
  $('#menuBackdrop').hidden=!show;
  document.body.classList.toggle('menu-open',show);
  if(show)$('#closeMenu').focus();
  else if(restoreFocus && mobileMenu.matches)$('#menuBtn').focus();
}
function navigate(page){
  if(workspaceLocked)return;
  setMenu(false);
  if(page==='profile')profile();
  else if(page==='projects')projects();
  else if(page==='today')todayPage();
  else if(page==='activity')activityPage();
  else home();
  window.scrollTo(0,0);
}
document.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>current===b.dataset.nav?$('#brandTitle').click():navigate(b.dataset.nav));
$('#profileShortcut').onclick=()=>navigate('profile');
$('#syncShortcut').onclick=()=>{navigate('profile');$('#syncPanel')?.scrollIntoView({block:'center',behavior:'smooth'})};
$('#menuBtn').onclick=()=>setMenu(!$('#sidebar').classList.contains('open'),true);
$('#closeMenu').onclick=()=>setMenu(false,true);
$('#menuBackdrop').onclick=()=>setMenu(false,true);
document.addEventListener('keydown',e=>{if(e.key==='Escape' && $('#sidebar').classList.contains('open'))setMenu(false,true)});
mobileMenu.addEventListener('change',()=>setMenu(false));
$('#brandPhotoButton').onclick=()=>{if(!workspaceLocked)$('#brandPhotoFile').click()};
$('#brandPhotoFile').onchange=async e=>{const file=e.target.files?.[0];e.target.value='';if(file)await setBrandPhoto(file)};
let catchProject=null,refreshUntil=0,reloading=false;
async function flushWorkspace(){
 try{
  if(window.nnpSync?.isReady())await Promise.race([window.nnpSync.flushNow(),new Promise(resolve=>setTimeout(resolve,1600))])
 }catch{}
}
async function reloadWorkspace(){
 if(reloading)return;
 reloading=true;
 await flushWorkspace();
 try{sessionStorage.setItem('workspace-start-home','1')}catch{}
 window.location.reload()
}
document.addEventListener('keydown',event=>{
 if(event.repeat||event.isComposing)return;
 if(event.key?.toLowerCase()!=='r'||!event.ctrlKey||event.altKey){
  refreshUntil=0;return
 }
 event.preventDefault();
 if(event.shiftKey){
  refreshUntil=0;reloadWorkspace();return
 }
 if(Date.now()<refreshUntil){
  refreshUntil=0;$('#brandTitle').click()
 }else refreshUntil=Date.now()+1000
},true);
window.addEventListener('blur',()=>{refreshUntil=0});
function refreshCurrentView(){
 const content=$('#content'),project=get(current);
 const x=window.scrollX,y=window.scrollY;
 const expanded=[...content.querySelectorAll('details')].map(d=>[d.id,d.open]);
 const draft=$('#taskText')?.value;
 const focus=$('#focusText')?.value,selection=$('#focusProject')?.value;
 // Keep live editor and assessment elements mounted, including their in-memory state.
 if($('#profileForm')||$('.simple-writer')||$('.studio')||$('dialog[open]')||$('#practicePad')?.open||$('#filesPad')?.open||$('#quizBody form')||$('#testReply')?.value){
  refreshAvatar();
  if($('.studio')&&!$('dialog[open]'))$('.studio').refreshPane?.();
  if(project)refreshStreakPanel(project);
  if(current==='career'){practiceCloud.retry();window.practiceFolder?.refresh();window.nnpChatGPT?.render()}
 }else if(current==='catch')catchup(catchProject);
 else if(project?.kind==='lifestyle')window.nnpLifestyle.render(project,content,save);
 else if(project)open(current,true,project.kind==='writer');
 else navigate(current);
 content.querySelectorAll('details').forEach((d,i)=>{
  const previous=d.id?expanded.find(([id])=>id===d.id):expanded[i];
  if(previous&&previous[0]===d.id)d.open=previous[1]
 });
 if(draft&&$('#taskText'))$('#taskText').value=draft;
 if(focus&&$('#focusText'))$('#focusText').value=focus;
 if(selection&&$('#focusProject'))$('#focusProject').value=selection;
 window.scrollTo(x,y)
}
$('#refreshTitle').onclick=()=>$('#brandTitle').click();
$('#brandTitle').onclick=async()=>{
 if(workspaceLocked)return;

 const button=$('#brandTitle');
 setMenu(false);button.disabled=true;
 try{refreshCurrentView();await flushWorkspace()}
 finally{button.disabled=false}
};
// Each account keeps an offline fallback separate from its cloud navigation record.
let sectionKey='workspace-section:local',restoring=null,section=null,startHome=false;
try{
 startHome=sessionStorage.getItem('workspace-start-home')==='1';
 sessionStorage.removeItem('workspace-start-home')
}catch{}
function rememberSection(extra={}){
 if(workspaceLocked||restoring)return;
 section={page:current,...extra};
 persistSection()
}
function persistSection(){
 if(!section||workspaceLocked||restoring||reloading)return;
 try{localStorage.setItem(sectionKey,JSON.stringify(section))}catch{}
}
function captureSection(){
 if(!section||workspaceLocked||restoring||section.page!==current)return;
 section.y=window.scrollY;
 if(current==='career'){
  const targets=['practicePad','filesPad','accuracy','testsTitle','addTask','notes'];
  const nearest=targets.map(id=>document.getElementById(id)).filter(Boolean)
   .map(node=>({id:node.id,top:node.getBoundingClientRect().top}))
   .filter(item=>item.top<=window.innerHeight*.45&&item.top>=-window.innerHeight)
   .sort((a,b)=>Math.abs(a.top)-Math.abs(b.top))[0];
  section.anchor=nearest?.id;
  section.pads=['practicePad','filesPad'].filter(id=>document.getElementById(id)?.open);
  section.phases=[...document.querySelectorAll('details.course-phase[open]')].map(d=>d.id)
 }
 if(section.story&&$('.simple-writer')){
  section.storyScroll=$('#story-treatment').scrollTop;
  section.scriptScroll=$('.ws-script').scrollTop
 }
 if(section.story)section.desk=$('.ws-desk')?.scrollTop;
 persistSection()
}
let scrollTimer;
window.addEventListener('scroll',()=>{
 clearTimeout(scrollTimer);scrollTimer=setTimeout(captureSection,200)
},{passive:true});
document.addEventListener('toggle',e=>{
 if(current==='career'&&e.target.isConnected&&e.target.matches('#practicePad,#filesPad,.course-phase'))captureSection()
},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)captureSection()});
window.addEventListener('pagehide',captureSection);
function resumeSection(remote){
 let saved=remote;
 if(!saved)try{saved=JSON.parse(localStorage.getItem(sectionKey))}catch{}
 if((startHome&&!remote)||!saved||typeof saved.page!=='string'){home();return}
 restoring=saved;
 try{
  const project=get(saved.page);
  if(project){
   open(project.id,true,project.kind==='writer'&&!saved.story);
   if(current==='career'){
    for(const pad of ['practicePad','filesPad']){
     const node=document.getElementById(pad);
     if(node&&saved.pads?.includes(pad))node.open=true
    }
    if(Array.isArray(saved.phases))document.querySelectorAll('details.course-phase').forEach(d=>d.open=saved.phases.includes(d.id))
   }
  }else if(saved.page==='catch'&&get(saved.project))catchup(saved.project);
  else navigate(saved.page);
  if(Number.isFinite(saved.y))window.scrollTo(0,saved.y);
  if(remote&&current==='career'&&['practicePad','filesPad','accuracy','testsTitle','addTask','notes'].includes(saved.anchor)){
   document.getElementById(saved.anchor)?.scrollIntoView({block:'start'})
  }
  if($('.simple-writer')){
   $('#story-treatment').scrollTop=saved.storyScroll||0;
   $('.ws-script').scrollTop=saved.scriptScroll||0;
   if(remote&&saved.pane===0&&matchMedia('(max-width:1000px)').matches)$('.write-card:last-child').scrollIntoView({block:'start'})
  }
  if(saved.desk&&$('.ws-desk'))$('.ws-desk').scrollTop=saved.desk
 }catch{home()}
 finally{restoring=null}
 section=current===saved.page?saved:{page:current};
 persistSection()
}
upgradeCourse(db);
if(workspaceLocked)lockWorkspace();else resumeSection();
function learningViewIdle(){
 return current==='career'&&!document.querySelector('#practicePad')?.open&&!document.querySelector('#filesPad')?.open&&!document.querySelector('#quizBody form')&&!document.querySelector('#testReply')?.value&&!document.querySelector('#taskText')?.value&&!document.activeElement?.matches('input,textarea,select')&&!document.querySelector('dialog[open]');
}
window.nnpApp={
 sectionForSync(uid){
  if(workspaceLocked||reloading||restoring||sectionKey!=='workspace-section:user:'+uid)return;
  captureSection();
  return section&&JSON.stringify(section)
 },
 resumeRemote(uid,location){
  if(workspaceLocked||reloading||sectionKey!=='workspace-section:user:'+uid)return false;
  if($('dialog[open], #profileForm, #quizBody form:not([data-graded])')||$('#taskText')?.value||$('#focusText')?.value||$('#testReply')?.value)return false;
  if(location.story&&!get(location.page)?.stories?.some(s=>s.id===location.story))return false;
  resumeSection(location);
  return true
 },
 getState:()=>structuredClone(db),getInitial:()=>structuredClone(initial),getLegacy:()=>{try{return JSON.parse(localStorage.getItem(KEY))||structuredClone(initial)}catch(e){return structuredClone(initial)}},setState(state,{goHome=false,resumeAccount}={}){db=structuredClone(state);migrateProjectNames(db);upgradeCourse(db);window.nnpLifestyle.ensure(db);if(resumeAccount!==undefined)sectionKey='workspace-section:'+(resumeAccount?'user:'+resumeAccount:'local');if(workspaceLocked)return;if(resumeAccount){
  const remote=window.sectionSync?.start(resumeAccount);
  const force=startHome;startHome=false;
  return force?home():resumeSection(remote)
 }if(goHome||current==='home')home();else if(current==='career')open('career',true);else if(current==='projects')projects();else if(current==='today')todayPage();else if(current==='activity')activityPage();else if(current==='profile'&&!$('#profileForm'))profile();else home()},canRefresh:()=>!workspaceLocked&&(learningViewIdle()||['home','projects','activity'].includes(current)||(current==='today'&&!document.querySelector('#focusText')?.value&&!document.activeElement?.matches('#focusText,#focusProject'))||(current==='profile'&&!$('#profileForm'))),refreshProfile(){if(current==='profile'&&!$('#profileForm'))profile()}};


// Appearance is saved separately from project data.
(function(){
  const root=document.documentElement, toggle=document.getElementById('themeToggle');
  function apply(theme) {
    root.dataset.theme=theme;
    const light=theme==='light';
    toggle.setAttribute('aria-pressed', String(light));
    toggle.setAttribute('aria-label', light?'Switch to dark mode':'Switch to light mode');
    toggle.title=light?'Switch to dark mode':'Switch to light mode';
    document.getElementById('themeIcon').textContent=light?'☾':'☀';
    document.getElementById('themeLabel').textContent=light?'Dark mode':'Light mode';
  }
  apply(root.dataset.theme==='light'?'light':'dark');
  toggle.addEventListener('click',()=>{
    const next=root.dataset.theme==='light'?'dark':'light';
    apply(next);
    try {localStorage.setItem('nnp-theme',next)} catch(e){}
  });
})();

// Only the GenAI project is exposed to the optional ChatGPT learning connection.
window.nnpLearning={
 canSync:()=>!workspaceLocked&&!$('#quizBody form:not([data-graded])')&&(window.nnpApp.canRefresh()||(current==='career'&&!document.activeElement?.matches('input:not([type=checkbox]),textarea'))),
 snapshot(){
  const p=get('career');if(!p)return null;
  return {testRequest:topicTests.requestInfo(p),currentTopic:topicTests.next(p)?.text||null,topics:p.tasks.slice(0,500).map(t=>({title:String(t.text).slice(0,180),completed:!!t.done,roadmapTopic:!!t.roadmapTopic,testAvailable:!!(topicTests.eligible(p,t)&&topicTests.available(t)),testRequired:!!(t===topicTests.next(p))})),progress:pct(p),totalTopics:p.roadmap?.totalTopics??null,completedRoadmapTopics:p.tasks.filter(t=>t.roadmapTopic&&t.done).length,nextTopic:String((p.roadmap?topicTests.step(p):p.next)||'').slice(0,240),targetDate:p.roadmap?.targetDate||null,sessions:(p.chatgptSessions||[]).slice(0,20),assessments:(p.learningAssessments||[]).slice(0,20)};
 },
 applyUpdates(updates){
  const p=get('career');if(!p||!this.canSync())return false;
  p.chatgptAppliedIds||=[];p.chatgptSessions||=[];p.learningAssessments||=[];
  let changed=false;
  for(const u of updates){
   if(p.chatgptAppliedIds.includes(u.id))continue;
   if(u.kind==='test'){
    const task=p.tasks.find(t=>t.testRequest===u.requestId&&t.text===u.topic);
    if(task&&topicTests.eligible(p,task)&&!task.activeTest){
     task.activeTest={rows:u.rows};
     delete task.testRequest;
    }
    p.chatgptAppliedIds.push(u.id);changed=true;continue
   }
   if(typeof u.topic!=='string'||typeof u.completed!=='boolean'||typeof u.id!=='string')continue;
   const canonical=name=>{const k=topicKey(name);return ({pythontuples:'tuples',tuple:'tuples',pythonsets:'sets',pythonfunctions:'functions',listcomprehensions:'listcomprehension',pythondictionaries:'dictionaries'})[k]||k};
   const matches=p.tasks.filter(t=>canonical(t.text)===canonical(u.topic));
   let task=matches.find(t=>t.roadmapTopic)||matches[0];
   if(!task){task={id:uid(),text:u.topic,done:false};p.tasks.push(task)}
   task.learningTopic=true;
   if(p.roadmap&&!task.roadmapTopic&&p.tasks.filter(t=>t.roadmapTopic).length<p.roadmap.totalTopics){
    task.roadmapTopic=true;
    task.roadmapOrder=1+Math.max(0,...p.tasks.map(t=>t.roadmapOrder||0));
   }
   if(u.next_topic)task.suggestedNext=u.next_topic;
   if(u.completed)task.lessonFinished=true;
   const active=topicTests.next(p);
   p.next=p.roadmap?topicTests.step(p):active?.text||u.next_topic||p.next;
   const session={topic:u.topic,completed:!!task.done,date:u.createdAt,summary:u.session_summary||''};
   p.chatgptSessions.unshift(session); // Queue receipt time is not necessarily the actual study date.
   p.history.unshift(new Date(u.createdAt).toLocaleString()+' — ChatGPT: '+u.topic+(task.done?' completed':u.completed?' lesson finished · test required':' practiced')+(u.session_summary?' · '+u.session_summary:''));
   if(typeof u.assessment_score==='number')p.learningAssessments.unshift({topic:u.topic,score:u.assessment_score,date:u.createdAt});
   p.chatgptAppliedIds.push(u.id);changed=true;
  }
  if(changed){save();if(current==='career')open('career');else if(current==='home')home();else if(current==='projects')projects();else if(current==='today')todayPage();else if(current==='activity')activityPage();}
  return updates.every(u=>p.chatgptAppliedIds.includes(u.id));
 }
};
