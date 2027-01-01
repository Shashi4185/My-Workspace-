window.productionBoard=function(root,project,draft,tab,scenes,save,show){
 const esc=escapeHTML,id=()=>crypto.randomUUID();
 const data=draft.production??={};
 const shot=['Storyboard','Shot List'].includes(tab);
 const key=shot?'Shots':tab;
 const people=data['Cast & Crew']??=(draft.characters||[]).filter(Boolean).map(name=>({id:id(),name,team:'Cast'}));
 const catalog=data.Catalog??=[],media=data['Files & Media']??=[],rows=data[key]??=[];
 const choices=items=>items.map(x=>[x.id,x.name]);
 const list=s=>s.split('|').map(x=>[x,x]);
 const scene=['scene','Scene',scenes],art=['media','Reference image',choices(media.filter(m=>m.image))];
 const schema={
 'Beat Sheet':['beat','Beat title',['lane','Storyline'],['act','Act'],['color','Card colour','color'],scene],
 Shots:['shot','Shot description',scene,art,['size','Framing',list('Wide|Medium|Close-up|Extreme close-up|Over shoulder|POV')],['move','Camera',list('Static|Pan|Tilt|Dolly|Tracking|Handheld')],['seconds','Duration (seconds)','number'],['status','Status',list('Planned|Ready|Filmed')]],
 Catalog:['element','Element name',['type','Category',list('Prop|Wardrobe|Location|Vehicle|Set dressing|Makeup|Sound|Equipment|Other')],['owner','Responsible person',choices(people)],art],
 'Cast & Crew':['person','Full name',['team','Team',list('Cast|Crew')],['role','Character or job'],['phone','Phone','tel'],['email','Email','email'],['rate','Day rate','number']],
 Budget:['expense','Expense',['department','Department'],['person','Person',choices(people)],['qty','Units','number'],['rate','Unit cost','number'],['actual','Actual spend','number'],scene],
 Schedule:['strip','Activity',scene,['date','Shoot date','date'],['time','Call time','time'],['end','Wrap time','time'],['location','Location'],['cast','Additional people',choices(people),'multiple']],
 'Files & Media':['asset','File title',['url','File or folder link (https)','url'],['image','Upload image preview','file'],scene],
 Breakdown:['requirement','Requirement',scene,['item','Catalog element',choices(catalog)],['person','Cast or crew',choices(people)],['qty','Quantity','number']],
 Comments:['comment','Comment',scene,['person','Assigned to',choices(people)],['status','Status',list('Open|Resolved')]]
 };
 const [noun,label,...fields]=schema[key];
 const lookup=(pairs,v)=>pairs.find(([k])=>k===v)?.[1]||'Unlinked';
 const amount=r=>Number(r.qty||0)*Number(r.rate||0);
 const sum=(rs,fn)=>rs.reduce((n,r)=>n+fn(r),0);
 const money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:data.currency||'INR'}).format(n);
 let filter='',query='';
 function commit(){
  if(key==='Cast & Crew')draft.characters=people.map(p=>p.name);
  save();render()
 }
 const options=(pairs,value)=>pairs.map(([v,t])=>`<option value="${esc(v)}" ${(Array.isArray(value)?value:[value]).includes(v)?'selected':''}>${esc(t)}</option>`).join('');
 const preview=src=>/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(src||'')?`<img src="${src}" alt="Reference">`:'';
 async function thumbnail(file){
  const bitmap=await createImageBitmap(file);
  const canvas=document.createElement('canvas'),scale=Math.min(1,400/bitmap.width,300/bitmap.height);
  canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
  canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
  return canvas.toDataURL('image/jpeg',.65)
 }
 function form(row={},existing=false){
  const modal=root.querySelector('dialog');
  const defaults={qty:1,color:'#9970c1',team:'Cast',status:key==='Comments'?'Open':'Planned',scene:filter};
  const value=k=>row[k]??defaults[k]??'';
  modal.innerHTML=`<form><h2>${existing?'Edit':'New'} ${noun}</h2>
  <label>${label}<input name="name" required maxlength="240" value="${esc(row.name)}"></label>
  ${fields.map(([k,l,t,m])=>`<label>${l}${Array.isArray(t)?
   `<select name="${k}" ${m||''} ${k==='scene'&&key==='Breakdown'?'required':''}>${m?'':'<option value="">Select…</option>'}${options(t,value(k))}</select>`:
   `<input name="${k}" type="${t||'text'}" ${t==='file'?'accept="image/*"':`value="${esc(value(k))}"`} ${t==='number'?'min="0" step="any"':''} ${t==='url'?'pattern="https://.+"':''}>`}</label>`).join('')}
  <label>Details<textarea name="detail">${esc(row.detail)}</textarea></label>
  <small role="alert"></small><div class="prod-actions"><button type="button">Cancel</button><button class="accent">Save ${noun}</button></div></form>`;
  const f=modal.querySelector('form'),field=k=>f.elements.namedItem(k);
  f.querySelector('button').onclick=()=>modal.close();
  if(key==='Budget')field('person').onchange=()=>{
   const person=people.find(p=>p.id===field('person').value);
   if(person?.rate)field('rate').value=person.rate
  };
  f.onsubmit=async e=>{
   e.preventDefault();
   const item={...row,id:row.id||id(),name:field('name').value.trim(),detail:field('detail').value};
   const error=msg=>f.querySelector('small').textContent=msg;
   if(!item.name)return error('Enter a title.');
   for(const [k,,type,m] of fields){
    if(type==='file')continue;
    item[k]=m?[...field(k).selectedOptions].map(o=>o.value):field(k).value
   }
   if(key==='Schedule'&&item.time&&item.end&&item.end<=item.time)return error('Choose a wrap time after the call time.');
   if(key==='Files & Media'){
    const file=field('image').files[0];
    if(file){
     f.querySelector('.accent').disabled=true;
     try{item.image=await thumbnail(file)}catch{return error('Choose a supported image.')}
     finally{f.querySelector('.accent').disabled=false}
     if(!modal.open||!f.isConnected)return
    }
    if(!item.image&&!item.url)return error('Add a link or an image.')
   }
   const next=existing?rows.map(r=>r===row?item:r):[...rows,item];
   const estimate={...project,stories:[...project.stories.filter(s=>s!==draft),{...draft,production:{...data,[key]:next}}]};
   if(new TextEncoder().encode(JSON.stringify(estimate)).length>830000)return error('Project near sync limit. Remove a preview or use a link.');
   rows.splice(0,rows.length,...next);
   modal.close();filter='';query='';renderShell();commit()
  };
  modal.showModal()
 }
 function draw(r){
  const modal=root.querySelector('dialog');
  modal.innerHTML='<h2>Sketch frame</h2><canvas width="640" height="360"></canvas><div class="prod-actions"><button>Clear</button><button>Cancel</button><button class="accent">Save frame</button></div>';
  const canvas=modal.querySelector('canvas'),ctx=canvas.getContext('2d');
  const [clear,cancel,saveFrame]=modal.querySelectorAll('button');
  const reset=()=>{ctx.fillStyle='#fff';ctx.fillRect(0,0,640,360)};
  reset();
  if(r.sketch&&preview(r.sketch)){
   const image=new Image();image.onload=()=>ctx.drawImage(image,0,0,640,360);image.src=r.sketch
  }
  const point=e=>[e.offsetX*640/canvas.clientWidth,e.offsetY*360/canvas.clientHeight];
  canvas.onpointerdown=e=>{
   canvas.setPointerCapture(e.pointerId);ctx.lineWidth=3;ctx.lineCap='round';
   ctx.beginPath();ctx.moveTo(...point(e))
  };
  canvas.onpointermove=e=>{
   if(canvas.hasPointerCapture(e.pointerId)){ctx.lineTo(...point(e));ctx.stroke()}
  };
  clear.onclick=reset;cancel.onclick=()=>modal.close();
  saveFrame.onclick=()=>{
   const sketch=canvas.toDataURL('image/jpeg',.65);
   if(new TextEncoder().encode(JSON.stringify(project)).length+sketch.length-(r.sketch?.length||0)>830000)return alert('Remove a preview to free project space.');
   r.sketch=sketch;modal.close();commit()
  };
  modal.showModal()
 }
 function remove(r){
  const linked=Object.values(data).some(a=>Array.isArray(a)&&a.some(x=>[x.person,x.item,x.owner,x.media,...(x.cast||[])].includes(r.id)));
  if(linked)return alert('This record is in use. Remove its links first.');
  if(confirm('Delete “'+r.name+'”?')){rows.splice(rows.indexOf(r),1);commit()}
 }
 function move(r,target){
  if(!target||r===target)return;
  const index=rows.indexOf(target);rows.splice(rows.indexOf(r),1);rows.splice(index,0,r);commit()
 }
 const summaries={
 'Beat Sheet':'Arrange story cards by act and storyline. Drag cards or use the arrows.',
 Storyboard:'Build a visual sequence with images from Files & Media. Shots also appear in Shot List.',
 'Shot List':'Plan coverage and track filmed shots. Changes update Storyboard.',
 Breakdown:'Link each scene to catalog items and people for the shoot.',
 Catalog:'Keep reusable elements here, then assign them in Breakdown.',
 'Files & Media':'Add compact image previews or HTTPS links. Keep full-size originals separately.',
 'Cast & Crew':'Manage contacts, roles and day rates for your production.',
 Budget:'Compare planned costs with actual spend. Select a person to load their day rate.',
 Schedule:'Plan shoot days. Select a day to print its call sheet.',
 Comments:'Assign scene feedback and track open comments.'
 };
 function renderShell(){
  root.innerHTML=`<div class="prod-head"><h2>${tab}</h2><button class="accent" data-add>＋ Add ${noun}</button></div>
   <p>${summaries[tab]}</p>
   <div class="prod-actions"><input type="search" placeholder="Search ${tab}" aria-label="Search records">
   ${fields.includes(scene)?`<select data-filter aria-label="Filter by scene"><option value="">All scenes</option>${options(scenes,filter)}</select>`:''}
   ${key==='Budget'?`<select data-currency aria-label="Currency">${options(list('INR|USD|EUR|GBP|AUD|CAD'),data.currency||'INR')}</select>`:''}
   ${shot?'<button data-jump="8">Media</button><button data-jump="'+(tab==='Storyboard'?10:3)+'">Switch view</button>':''}
   ${key==='Breakdown'?'<button data-jump="4">Catalog</button><button data-jump="5">Cast & Crew</button>':''}
   <button data-export>Export CSV</button></div>
   <div class="prod-results"></div>
   <details ${draft.planning?.[tab]||!rows.length?"open":""}><summary>Project notes</summary><textarea aria-label="Planning notes">${esc(draft.planning?.[tab])}</textarea></details><dialog></dialog>`;
  root.querySelector('[data-add]').onclick=()=>form();
  root.querySelector('input').oninput=e=>{query=e.target.value.trim().toLowerCase();render()};
  if(fields.includes(scene))root.querySelector('[data-filter]').onchange=e=>{filter=e.target.value;render()};
  if(key==='Budget')root.querySelector('[data-currency]').onchange=e=>{data.currency=e.target.value;commit()};
  root.querySelector('textarea').oninput=e=>{(draft.planning??={})[tab]=e.target.value;save()};
  root.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>show(+b.dataset.jump));
  root.querySelector('[data-export]').onclick=exportRows
 }
 function display(r,[k,,type]){
  if(!r[k]||k==='image'||k==='color')return '';
  if(!Array.isArray(type))return r[k];
  return [r[k]].flat().map(v=>lookup(type,v)).join(', ')
 }
 function visible(){
  return rows.filter(r=>(!filter||r.scene===filter)&&[r.name,r.detail,...fields.map(f=>display(r,f))].join(' ').toLowerCase().includes(query))
 }
 function exportRows(){
  const cols=fields.filter(([k])=>!['image','color'].includes(k));
  const lines=[[label,...cols.map(f=>f[1]),'Details',...(key==='Budget'?['Planned']:[])],...visible().map(r=>[r.name,...cols.map(f=>display(r,f)),r.detail,...(key==='Budget'?[amount(r)]:[])])];
  const csv=lines.map(line=>line.map(v=>'"'+String(v??'').replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n');
  const a=document.createElement('a');a.download=tab+'.csv';a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 function card(r){
  const img=preview(r.sketch||r.image||media.find(x=>x.id===r.media)?.image);
  const color=/^#[0-9a-f]{6}$/i.test(r.color)?r.color:'#9864a3';
  const index=rows.indexOf(r);
  return `<article draggable="true" data-row="${index}" style="--stripe:${color}">
   ${img||(tab==='Storyboard'?'<div class="prod-frame">Frame '+(index+1)+'</div>':'')}
   <div><small>${noun.toUpperCase()} ${String(index+1).padStart(2,'0')}</small>
   <h3>${esc(r.name)}</h3>
   ${fields.map(f=>{const v=display(r,f);return v&&f[0]!=='url'?`<div><b>${f[1]}</b> ${esc(v)}</div>`:''}).join('')}
   ${/^https:\/\//i.test(r.url||'')?`<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">Open file ↗</a>`:''}
   ${key==='Budget'?'<strong>Planned '+money(amount(r))+'</strong>':''}
   ${r.detail?`<p>${esc(r.detail)}</p>`:''}</div>
   <div class="prod-actions">${shot?'<button data-sketch>Draw</button>':''}<button data-edit-row>Edit</button><button data-up aria-label="Move earlier">↑</button><button data-down aria-label="Move later">↓</button><button data-delete>Delete</button></div>
   </article>`
 }
 function group(r){
  if(key==='Beat Sheet')return r.act||'Story beats';
  if(key==='Schedule')return r.date||'Unscheduled';
  if(key==='Budget')return r.department||'Other expenses';
  if(key==='Cast & Crew')return r.team||'Other';
  if(key==='Catalog')return r.type||'Other';
  if(key==='Comments')return r.status||'Open';
  if(key==='Breakdown'||shot)return r.scene?lookup(scenes,r.scene):'No scene';
  return 'Library'
 }
 function callsheet(rs){
  const conflicts=rs.filter((r,i)=>r.time&&rs.slice(0,i).some(prev=>prev.time&&prev.end>r.time));
  const needs=(data.Breakdown||[]).filter(n=>n.scene&&rs.some(r=>r.scene===n.scene));
  const team=people.filter(p=>needs.some(n=>n.person===p.id)||rs.some(r=>r.cast?.includes(p.id)));
  const items=needs.filter(n=>n.item).map(n=>lookup(choices(catalog),n.item)+' × '+(n.qty||1));
  return `<section class="prod-call"><strong>${esc(draft.title)} · Call sheet</strong>${conflicts.length?`<b>Overlapping calls · ${conflicts.map(r=>esc(r.name)).join(", ")}</b>`:""}
  <p>${team.map(p=>[p.name,p.role,p.phone].filter(Boolean).map(esc).join(' · ')).join('<br>')||'No people assigned'}</p>
  <div>Bring · ${items.map(esc).join(', ')||'No items assigned'}</div><button data-call>Print call sheet</button></section>`
 }
 function render(){
  const result=root.querySelector('.prod-results'),rs=visible(),groups=new Map();
  for(const r of rs){
   const g=group(r);if(!groups.has(g))groups.set(g,[]);groups.get(g).push(r)
  }
  let entries=[...groups];
  if(key==='Schedule')entries.sort(([a],[b])=>a.localeCompare(b));
  const expected=sum(rs,amount),actual=sum(rs,r=>Number(r.actual||0));
  let summary=rs.length+' '+noun+(rs.length===1?'':'s');
  if(key==='Budget')summary='Planned '+money(expected)+' · Actual '+money(actual)+' · Remaining '+money(expected-actual);
  if(shot)summary+=' · '+sum(rs,r=>Number(r.seconds||0))+' seconds · '+rs.filter(r=>r.status==='Filmed').length+' filmed';
  const missing=scenes.filter(([v])=>!rows.some(r=>r.scene===v));
  result.innerHTML=`<div class="prod-total">${summary}</div>
  ${key==='Schedule'&&missing.length?`<details open><summary>Unscheduled scenes (${missing.length})</summary>${missing.map(([v,t])=>`<button data-schedule="${esc(v)}">＋ ${esc(t)}</button>`).join('')}</details>`:''}
  ${fields.includes(scene)&&!scenes.length?'<p>Format a line as Scene Heading in Script to link scenes here.</p>':''}
  ${entries.map(([g,items])=>{
   if(key==='Schedule')items.sort((a,b)=>(a.time||'99').localeCompare(b.time||'99'));
   return `<div class="prod-group"><h3>${esc(g)} ${key==='Budget'?' · '+money(sum(items,amount)):''}</h3>
    ${key==='Schedule'?callsheet(items):''}
    <div class="prod-grid ${tab==='Shot List'||key==='Schedule'?'prod-list':''}">${items.map(card).join('')}</div></div>`
  }).join('')||'<div class="prod-empty">'+(filter||query?'No matching records.':'Use Add '+noun+' to get started.')+'</div>'}`;
  for(const b of result.querySelectorAll('[data-schedule]'))b.onclick=()=>form({name:lookup(scenes,b.dataset.schedule),scene:b.dataset.schedule});
  for(const b of result.querySelectorAll('[data-call]'))b.onclick=()=>{
   const group=b.closest('.prod-group');group.classList.add('printing');
   window.print();group.classList.remove('printing')
  };
  for(const el of result.querySelectorAll('article')){
   const r=rows[+el.dataset.row],items=groups.get(group(r)),index=items.indexOf(r);
   if(shot)el.querySelector('[data-sketch]').onclick=()=>draw(r);
   el.querySelector('[data-edit-row]').onclick=()=>form(r,true);
   el.querySelector('[data-delete]').onclick=()=>remove(r);
   for(const [selector,delta] of [['[data-up]',-1],['[data-down]',1]]){
    const btn=el.querySelector(selector),target=items[index+delta];
    btn.disabled=!target||key==='Schedule';btn.onclick=()=>move(r,target)
   }
   el.ondragstart=e=>e.dataTransfer.setData('application/x-writer',r.id);
   el.ondragover=e=>e.preventDefault();
   el.ondrop=e=>{
    e.preventDefault();const source=items.find(x=>x.id===e.dataTransfer.getData('application/x-writer'));
    if(source&&key!=='Schedule')move(source,r)
   }
  }
 }
 renderShell();render()
};
