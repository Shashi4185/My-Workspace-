/* LIFE 2.0: project-scoped data and UI; uses the existing workspace save bridge. */
window.nnpLifestyle=(()=>{
 const ID='shashi-2',LEGACY_START='2026-12-20',DAY=86400000;
 const categories=['Physical fitness','Self-confidence','Discipline','Focus and concentration','Communication skills','Technical knowledge','Financial stability','Time management','Personal appearance','Career satisfaction'];
 const baseline=[5,5,5,5,5,5,5,5,5,5],targets=[8,8,9,8,8,8,5,9,7,5];
 const phases=[
  {name:'RESET',dates:'Phase 1',goal:'Build a sustainable routine for sleep, movement, grooming, focus and spending.',career:'Python foundations, OOP, SQL and Git.'},
  {name:'REBUILD',dates:'Phase 2',goal:'Strengthen confidence, communication, fitness and consistent learning.',career:'Build REST APIs and database-backed projects with Django or FastAPI.'},
  {name:'EVOLVE',dates:'Phase 3',goal:'Review habits, finances and wellbeing; sustain what works.',career:'Polish portfolio, mock interviews and apply to suitable roles.'}
 ];
 const first=[
  ['Physical','Exercise for 30–45 minutes'],['Appearance','Complete personal grooming'],['Mental','Meditate for 10 minutes'],['Environment','Organize your workspace'],['Focus','Complete two distraction-free study sessions'],['Technical','Practise Python for one hour'],['Communication','Practise English for 20 minutes'],['Financial','Record expenses and outstanding debts'],['Professional','Prepare a career action plan'],['Discipline','Sleep by 10 PM']
 ];
 const recurring=[
  ['Physical','Move or exercise comfortably; rest when needed'],['Appearance','Complete your grooming routine'],['Mental','Take a quiet break or journal'],['Environment','Prepare a distraction-free workspace'],['Focus','Complete a focused study session'],['Technical','Practise a career skill'],['Communication','Practise spoken English'],['Financial','Record today’s expenses'],['Professional','Complete the phase career action'],['Discipline','Keep a consistent sleep schedule']
 ];
 const timetable=[['6:00 AM','Wake up and drink water'],['6:15 AM','Meditation — 10 minutes'],['6:30 AM','Walking or exercise'],['7:15 AM','Bath and personal grooming'],['8:00 AM','Breakfast'],['8:30 AM','Clean room and workspace'],['9:30 AM','Python practice'],['11:00 AM','Spoken English practice'],['11:30 AM','Organize personal finances'],['12:30 PM','Lunch'],['1:00 PM','Rest'],['2:00 PM','Career planning'],['3:00 PM','Personal project development'],['4:30 PM','Free time'],['5:30 PM','Evening walk'],['6:30 PM','Story writing'],['7:30 PM','Dinner'],['8:30 PM','Prepare for Monday’s classes'],['9:30 PM','Review Day 1'],['10:00 PM','Sleep']];
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const startFor=p=>p?.lifestyle?.startDate||LEGACY_START;
 const dateAt=(n,p=activeProject)=>new Date(Date.parse(startFor(p))+(n-1)*DAY).toISOString().slice(0,10);
 const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).filter(p=>p.type!=='literal').reduce((o,p)=>(o[p.type]=p.value,o),{});
 const todayISO=()=>{const t=today();return t.year+'-'+t.month+'-'+t.day};
 const currentDay=(p=activeProject)=>Math.floor((Date.parse(todayISO())-Date.parse(startFor(p)))/DAY)+1;
 const phase=n=>phases[Math.floor((n-1)/30)];
 const money=n=>Number(n||0).toLocaleString('en-IN',{maximumFractionDigits:2});
 const mean=a=>(a.reduce((s,v)=>s+Number(v),0)/a.length).toFixed(1);
 const newProject=()=>({id:ID,name:'Life 2.0',kind:'lifestyle',icon:'🔥',tasks:[],notes:'90-day personal and professional transformation.',next:'Start Day 1 · The Beginning',history:[],lifestyle:{version:1,startDate:todayISO(),days:{},baseline:[...baseline],assessment:[...baseline],budget:{income:0,essentials:0,debt:0,learning:0,personal:0}}});
 function ensure(state){if(!Array.isArray(state.projects))return false;if(state.projects.some(p=>p.id===ID))return false;state.projects.push(newProject());return true}
 const count=d=>Array.isArray(d?.done)?d.done.filter(Boolean).length:0;
 const logs=p=>Object.entries(p.lifestyle.days).filter(([k])=>Number(k)>=1&&Number(k)<=90);
 const completed=p=>logs(p).filter(([,d])=>count(d)===10).length;
 const percent=p=>Math.round(completed(p)/90*100);
 let activeDay=1,tab='daily',activeProject=null;
 const tabs=[['daily','Daily missions'],['roadmap','Roadmap'],['assessment','Assessment'],['track','Trackers'],['journal','Journal'],['analytics','Analytics']];
 const stat=(a,b,c='')=>`<div class="life-stat"><span>${escape(a)}</span><strong>${escape(b)}</strong>${c?'<small>'+escape(c)+'</small>':''}</div>`;
 const field=(label,key,value,{type='number',max=10000000,step='1',min=0}={})=>`<label>${label}<input data-life-field="${key}" type="${type}" ${type==='number'?`min="${min}" max="${max}" step="${step}"`:''} value="${escape(value??'')}" placeholder="${type==='number'?'Not recorded':'Add details'}"></label>`;
 const bar=n=>`<div class="progress"><div style="width:${Math.max(0,Math.min(100,n))}%"></div></div>`;
 function render(p,root,save,{reset=false,resume}={}){
  if(activeProject!==p||reset){activeProject=p;activeDay=Math.max(1,Math.min(90,currentDay()));tab='daily'}
  if(resume&&tabs.some(([key])=>key===resume.lifeTab)){
   tab=resume.lifeTab;
   if(Number.isInteger(resume.day)&&resume.day>=1&&resume.day<=90)activeDay=resume.day
  }
  rememberSection({lifeTab:tab,day:activeDay});
  const l=p.lifestyle,n=activeDay,d=l.days[n]||{},missions=n===1?first:recurring,ph=phase(n),done=count(d);
  const phaseIdx=Math.floor((n-1)/30);
  const update=(fn)=>{fn(l);const next=Array.from({length:90},(_,i)=>i+1).find(i=>count(l.days[i])<10);p.next=next?'Day '+next+' · '+(next===1?'The Beginning':phase(next).name):'All 90 days complete';save()};
  const dayUpdate=(key,value)=>update(()=>{const day=l.days[n]||=( {} );day[key]=value});
  let body='';
  if(tab==='daily'){
   body=`<section class="card life-section"><div class="life-section-head"><div><h2>Day ${String(n).padStart(2,'0')} — ${n===1?'The Beginning':ph.name}</h2><p class="muted">${escape(dateAt(n))} · ${done}/10 missions complete</p></div><strong class="life-percent">${done*10}%</strong></div>${bar(done*10)}<div class="life-checklist">${missions.map(([label,task],i)=>`<label class="life-check ${d.done?.[i]?'is-done':''}"><input type="checkbox" data-life-mission="${i}" ${d.done?.[i]?'checked':''}><span><b>${label}</b><small>${task}</small></span></label>`).join('')}</div><p class="muted">Aim for 7 out of 10. Missing a task does not erase your progress.</p></section>
   <section class="card life-section"><h2>${n===1?'Day 1 timetable':'Daily schedule'}</h2>${n===1?`<div class="life-schedule">${timetable.map(([t,a])=>`<div><time>${t}</time><span>${a}</span></div>`).join('')}</div>`:'<p>Plan your day around work, rest, one focused learning session and your personal goals.</p>'+field('Today’s main priority','priority',d.priority,{type:'text'})}</section>`;
  } else if(tab==='roadmap'){
   body=`<section class="card life-section"><h2>90-day transformation</h2><p class="muted">${escape(dateAt(1,p))} – ${escape(dateAt(90,p))} · 30 days per phase</p><div class="life-phases">${phases.map((x,i)=>{const total=logs(p).filter(([k,v])=>Math.floor((Number(k)-1)/30)===i&&count(v)===10).length;return `<div class="life-phase ${i===phaseIdx?'selected':''}"><div class="life-section-head"><h3>${x.name}</h3><span>${total}/30 days</span></div><p class="muted">${x.dates} · Days ${i*30+1}–${i*30+30}</p><p>${x.goal}</p><p><b>Career:</b> ${x.career}</p>${bar(total/30*100)}<button type="button" class="secondary" data-life-jump="${i*30+1}">View first day</button></div>`}).join('')}</div></section>`;
  } else if(tab==='assessment'){
   body=`<section class="card life-section"><h2>Lifestyle assessment</h2><p class="muted">Rate your current situation honestly. Targets are aspirational.</p><div class="life-stats">${stat('Baseline',l.baseline?mean(l.baseline)+'/10':'Not recorded')}${stat('Latest self-rating',mean(l.assessment)+'/10')}${stat('Aspirational target',mean(targets)+'/10')}</div><div class="life-assessment">${categories.map((c,i)=>`<label><span>${c} <b data-life-score="${i}">${l.assessment[i]}/10</b></span><input type="range" min="1" max="10" step="1" data-life-rating="${i}" value="${l.assessment[i]}"><small>Baseline ${baseline[i]} · Target ${targets[i]}</small></label>`).join('')}</div><p class="muted">These are personal ratings, not clinical measures.</p></section>`;
  } else if(tab==='track'){
   const b=l.budget,remaining=Number(b.income)-['essentials','debt','learning','personal'].reduce((s,k)=>s+Number(b[k]),0);
   body=`<div class="life-tracker-grid"><section class="card life-section"><h2>Fitness &amp; rest</h2><div class="life-fields">${field('Movement (minutes)','exercise',d.exercise,{max:1440})}${field('Steps','steps',d.steps,{max:100000})}${field('Sleep (hours)','sleep',d.sleep,{max:24,step:'.1'})}${field('Activity / recovery notes','activity',d.activity,{type:'text'})}</div></section>
    <section class="card life-section"><h2>Focus &amp; career</h2><div class="life-fields">${field('Focused study (minutes)','focus',d.focus,{max:1440})}${field('Career learning (minutes)','learning',d.learning,{max:1440})}${field('Job applications sent','applications',d.applications,{max:1000})}${field('Topic or career action','careerAction',d.careerAction,{type:'text'})}</div><p class="muted">${ph.career}</p></section></div>
    <section class="card life-section"><h2>Financial tracking</h2><h3>Monthly planned budget (₹)</h3><p class="muted">Starting values from your budget planner. Edit them to match actual commitments.</p><div class="life-fields">${Object.entries({income:'Monthly salary',essentials:'Essential expenses',debt:'Fees and debt repayment',learning:'Career development',personal:'Personal expenses'}).map(([k,v])=>`<label>${v}<input type="number" data-life-budget="${k}" min="0" max="10000000" step=".01" value="${escape(b[k])}"></label>`).join('')}</div><p class="life-balance" id="lifeBalance">${remaining>=0?'Available for savings':'Monthly shortfall'}: ₹${money(Math.abs(remaining))}</p><h3>Day ${n} spending</h3><div class="life-fields">${field('Amount spent (₹)','spending',d.spending,{step:'.01'})}${field('Spending details','spendNote',d.spendNote,{type:'text'})}</div></section>`;
  } else if(tab==='journal'){
   body=`<section class="card life-section"><h2>Day ${n} journal</h2><label>What went well?<textarea maxlength="1500" data-life-field="wins" placeholder="Your wins today…">${escape(d.wins)}</textarea></label><label>What challenged you?<textarea maxlength="1500" data-life-field="challenges" placeholder="What was difficult?">${escape(d.challenges)}</textarea></label><label>What will you do differently tomorrow?<textarea maxlength="1500" data-life-field="tomorrow" placeholder="Your next action…">${escape(d.tomorrow)}</textarea></label><p class="muted">Your journal stays in your workspace; it is not shared with ChatGPT's GenAI connection.</p></section>`;
  } else {
   const entries=logs(p),sum=k=>entries.reduce((s,[,v])=>s+Number(v[k]||0),0),tracked=entries.filter(([,v])=>count(v)>0).length,missionsDone=entries.reduce((s,[,v])=>s+count(v),0),recent=Array.from({length:Math.min(14,n)},(_,i)=>n-Math.min(14,n)+1+i);
   body=`<section class="card life-section"><h2>Transformation analytics</h2><div class="life-stats">${stat('Fully completed days',completed(p)+'/90')}${stat('Days with missions',tracked)}${stat('Missions completed',missionsDone+'/900')}${stat('Movement',sum('exercise')+' min')}${stat('Focus',sum('focus')+' min')}${stat('Career learning',sum('learning')+' min')}${stat('Applications sent',sum('applications'))}${stat('Recorded spending','₹'+money(sum('spending')))}</div></section><section class="card life-section"><h2>Mission completion · up to Day ${n}</h2><div class="life-chart">${recent.map(i=>`<div class="life-chart-col" title="Day ${i}: ${count(l.days[i])*10}%"><span>${count(l.days[i])}/10</span><div class="life-chart-track"><i style="height:${count(l.days[i])*10}%"></i></div><small>D${i}</small></div>`).join('')}</div><p class="muted">Most recent 14 days through the selected date. Unrecorded days count as zero.</p></section>`;
  }
  root.innerHTML=`<div class="life"><div class="actions"><button class="secondary" data-action="home">Home</button><button class="secondary" data-action="profile">Cloud sync</button></div><section class="card life-hero"><div><p class="muted">${escape(dateAt(1,p))} – ${escape(dateAt(90,p))}</p><h2>${currentDay()<1?'Ready to begin':currentDay()>90?'90-day journey':'Day '+currentDay()+' of 90'}</h2><p>Personal &amp; professional transformation</p></div><div class="life-stats">${stat('Completed days',completed(p)+'/90')}${stat('Journey progress',percent(p)+'%')}${stat('Phase',ph.name)}</div>${bar(percent(p))}</section>${window.nnpStreak?.panel(p)||""}<div class="life-controls"><div class="life-nav" aria-label="Transformation views">${tabs.map(([id,label])=>`<button type="button" class="secondary ${id===tab?'active':''}" data-life-tab="${id}" aria-pressed="${id===tab}">${label}</button>`).join('')}</div><div class="life-day"><button type="button" class="secondary" data-life-move="-1" aria-label="Previous day" ${n===1?'disabled':''}>‹</button><label>Day <select aria-label="Select a day" id="lifeDay">${Array.from({length:90},(_,i)=>`<option value="${i+1}" ${i+1===n?'selected':''}>Day ${i+1} · ${dateAt(i+1)}</option>`).join('')}</select></label><button type="button" class="secondary" data-life-move="1" aria-label="Next day" ${n===90?'disabled':''}>›</button><button type="button" class="secondary" data-life-today>Today</button></div></div>${body}<p class="hint">Changes are saved through your existing workspace sync. No day is marked complete automatically.</p></div>`;
  const rerender=()=>render(p,root,save);
  root.querySelectorAll('[data-life-tab]').forEach(e=>e.onclick=()=>{tab=e.dataset.lifeTab;rerender()});
  root.querySelector('#lifeDay').onchange=e=>{activeDay=Number(e.target.value);rerender()};
  root.querySelectorAll('[data-life-move]').forEach(e=>e.onclick=()=>{activeDay=Math.max(1,Math.min(90,activeDay+Number(e.dataset.lifeMove)));rerender()});
  root.querySelector('[data-life-today]').onclick=()=>{activeDay=Math.max(1,Math.min(90,currentDay()));rerender()};
  root.querySelectorAll('[data-life-jump]').forEach(e=>e.onclick=()=>{activeDay=Number(e.dataset.lifeJump);tab='daily';rerender()});
  root.querySelectorAll('[data-life-mission]').forEach(e=>e.onchange=()=>{const next=Array.from({length:10},(_,i)=>!!d.done?.[i]);next[Number(e.dataset.lifeMission)]=e.checked;if(e.checked&&n===currentDay())window.nnpStreak?.log(p);dayUpdate('done',next);rerender()});
  root.querySelectorAll('[data-life-field]').forEach(e=>{e.maxLength=1500;e.oninput=()=>{if(e.type==='number'){if(e.value===''){dayUpdate(e.dataset.lifeField,null);return}if(!e.validity.valid)return;dayUpdate(e.dataset.lifeField,Number(e.value))}else dayUpdate(e.dataset.lifeField,e.value.slice(0,1500))}});
  root.querySelectorAll('[data-life-rating]').forEach(e=>{e.oninput=()=>{const i=Number(e.dataset.lifeRating);update(()=>l.assessment[i]=Number(e.value));root.querySelector('[data-life-score="'+i+'"]').textContent=e.value+'/10';root.querySelectorAll('.life-section .life-stat strong')[1].textContent=mean(l.assessment)+'/10'};});
  root.querySelectorAll('[data-life-budget]').forEach(e=>e.oninput=()=>{if(!e.validity.valid||e.value==='')return;update(()=>l.budget[e.dataset.lifeBudget]=Number(e.value));const b=l.budget,r=Number(b.income)-['essentials','debt','learning','personal'].reduce((s,k)=>s+Number(b[k]),0);root.querySelector('#lifeBalance').textContent=(r>=0?'Available for savings':'Monthly shortfall')+': ₹'+money(Math.abs(r))});
 }
 return {ID,ensure,percent,completed,render,dateAt,currentDay,newProject,baseline,targets};
})();
