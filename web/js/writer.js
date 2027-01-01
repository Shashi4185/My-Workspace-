window.writerStudio=function(root,project,draft,saveDraft,overview,resumePane,advanced=false){
 const tabs=['Script','Title Page','Beat Sheet','Storyboard','Catalog','Cast & Crew','Budget','Schedule','Files & Media','Breakdown','Shot List','Comments'];
 const treatmentPane=tabs.push('Story Treatment')-1;
 const formats={h2:'Scene Heading',div:'Action',h3:'Character',h4:'Dialogue',h5:'Parenthetical',h6:'Transition'};
 const options=Object.entries(formats).map(([tag,label])=>`<option value="${tag}">${label}</option>`).join('');
 root.innerHTML=`<div class="studio">
 <div class="ws-side">
 <button data-action="home" class="ws-home">⌂ &nbsp; WRITER</button>
 <div class="ws-project"><span>✎</span><div><input aria-label="Project title" data-title placeholder="Untitled"><input aria-label="Genre" data-genre placeholder="Genre"></div></div>
 <select aria-label="Switch story" data-stories></select>
 <button data-action="newStory" class="ws-new">＋ New story</button>
 ${[0,treatmentPane,...tabs.slice(1,-1).map((_,i)=>i+1)].map(i=>`<button data-pane="${i}">${tabs[i]}</button>`).join('')}
 <button data-overview>Project overview ↗</button>
 </div>
 <div class="ws-main">
 <div class="ws-bar"><button data-menu aria-label="Toggle project sidebar">☰</button><button data-simple>← Write</button><button data-refresh-pane title="Refresh this section"></button>
 <button data-file>File</button><button data-edit>Edit</button><button data-view>View</button><button data-help>Help</button>
 <button class="ws-share">Share</button></div>
 <div class="ws-format"><select aria-label="Screenplay format">${options}</select>
 <button data-cmd="bold" aria-label="Bold"><b>B</b></button><button data-cmd="italic" aria-label="Italic"><i>I</i></button><button data-cmd="underline" aria-label="Underline"><u>U</u></button>
 <button data-pane="11" aria-label="Comments">☵</button>
 <select aria-label="Zoom" data-zoom>${[65,75,90,100,110,125,150].map(n=>`<option ${n===100?'selected':''}>${n}%</option>`).join('')}</select>
 <button data-cmd="undo" aria-label="Undo">↶</button><button data-cmd="redo" aria-label="Redo">↷</button></div>
 <div class="ws-desk"><div class="ws-paper">
 <div class="ws-script" role="textbox" aria-label="Screenplay" aria-multiline="true" contenteditable="true"></div>
 <div class="ws-cover" hidden>${['title','author','based on','copyright','contact info'].map(k=>`<input data-cover="${k}" aria-label="${k}" placeholder="${k.toUpperCase()}">`).join('')}</div>
 <section class="ws-treatment" hidden>
 <label for="story-treatment">Story Treatment</label>
 <textarea id="story-treatment" placeholder="Tell the whole story in prose, from the opening scene to the final moment…" spellcheck="true"></textarea>
 <div class="treatment-print"></div>
 </section>
 <div class="ws-plan" hidden></div>
 </div></div>
 <div class="ws-tools"><button data-tools>TOOLS</button><button data-pane="2">◫ &nbsp; Beats</button><button data-pane="9">✧ &nbsp; Breakdown</button><button data-pane="10">▣ &nbsp; Shot List</button></div>
 <div class="ws-foot"><button data-pane="0">Script</button><span></span><button data-print>Print / PDF</button></div>
 <dialog><button data-close>× Close</button><div></div></dialog>
 </div></div>`;
 const find=q=>root.querySelector(q),all=q=>root.querySelectorAll(q);
 const ui=find('.studio'),editor=find('.ws-script'),format=find('.ws-format select'),plan=find('.ws-plan'),cover=find('.ws-cover'),desk=find('.ws-desk');
 const title=find('[data-title]'),stories=find('[data-stories]'),dialog=find('dialog');
 let pane=0;
 for(const s of project.stories.includes(draft)?project.stories:[draft,...project.stories]){
  stories.add(new Option(s.title||'Untitled',s.id,false,s===draft))
 }
 stories.onchange=()=>story(stories.value);
 find('[data-overview]').onclick=overview;
 function updateTitle(value){
  title.value=find('[data-cover="title"]').value=value;
  stories.selectedOptions[0].textContent=value||'Untitled';
  find('[data-refresh-pane]').textContent=tabs[pane]+' · '+(value||'Untitled')
 }
 updateTitle(draft.title);
 title.oninput=()=>{draft.title=title.value;updateTitle(draft.title);saveDraft()};
 find('[data-genre]').value=draft.genre||'';
 find('[data-genre]').oninput=e=>{draft.genre=e.target.value;saveDraft()};
 for(const input of all('[data-cover]')){
  const key=input.dataset.cover;
  if(key!=='title')input.value=draft.cover?.[key]||'';
  input.oninput=()=>{
   if(key==='title'){draft.title=input.value;updateTitle(input.value)}
   else (draft.cover??={})[key]=input.value;
   saveDraft()
  }
 }
 // Rebuild only supported elements. Never insert stored markup or attributes directly.
 function clean(source){
  const dest=document.createElement('div');
  for(const node of source.childNodes){
   if(node.nodeType===3){dest.append(node.data);continue}
   if(node.nodeType!==1)continue;
   const tag=node.localName;
   if(!Object.hasOwn(formats,tag)&&!['p','b','i','u','br','strong','em'].includes(tag)){
    dest.append(node.textContent);continue
   }
   const el=document.createElement(tag);
   if(tag==='h2'&&/^[a-z0-9-]{1,50}$/i.test(node.dataset.scene||''))el.dataset.scene=node.dataset.scene;
   el.append(...clean(node).childNodes);dest.append(el)
  }
  return dest
 }
 if(draft.screenplay&&draft.body===draft.screenplay.text){
  const template=document.createElement('template');
  template.innerHTML=draft.screenplay.html;
  editor.append(...clean(template.content).childNodes)
 }else{
  for(const line of (draft.body||'').split('\n')){
   const block=document.createElement(!draft.body||/^(INT|EXT)\./i.test(line)?'h2':'div');
   block.append(line||document.createElement('br'));editor.append(block)
  }
 }
 const treatment=find('.ws-treatment'),prose=find('#story-treatment');
 prose.value=draft.treatment||'';
 const text=()=>pane===treatmentPane?prose.value:draft.body;
 function fit(){
  const scroll=desk.scrollTop;
  prose.style.height='auto';
  prose.style.height=prose.scrollHeight+'px';
  desk.scrollTop=scroll;
  find('.treatment-print').textContent=prose.value
 }
 prose.oninput=()=>{draft.treatment=prose.value;fit();stats();saveDraft()};
 new ResizeObserver(()=>{if(treatment.isConnected&&!treatment.hidden)fit()}).observe(treatment.querySelector('label'));
 function stats(){
  if(!advanced){
   for(const [key,value] of [['story',prose.value],['script',draft.body]]){
    const count=(value.match(/\S+/g)||[]).length;
    find('[data-count="'+key+'"]').textContent=count+(count===1?' word':' words')
   }
   return
  }
  const words=(text().match(/\S+/g)||[]).length;
  const scenes=[...editor.querySelectorAll('h2')].filter(h=>h.textContent.trim()).length;
  find('.ws-foot span').textContent=words+(words===1?' word':' words')+(pane===treatmentPane?'':' · '+scenes+(scenes===1?' scene':' scenes'))+' · Autosave on'
 }
 function scenes(){
  const seen=new Set();
  return [...editor.querySelectorAll('h2')].filter(h=>h.textContent.trim()).map((h,i)=>{
   if(!h.dataset.scene||seen.has(h.dataset.scene))h.dataset.scene=crypto.randomUUID();
   seen.add(h.dataset.scene);
   return [h.dataset.scene,(i+1)+' · '+h.textContent.toUpperCase()]
  })
 }
 function store(){
  scenes();
  draft.body=editor.innerText.replace(/\n+$/,'');
  draft.screenplay={text:draft.body,html:clean(editor).innerHTML};
  stats();saveDraft()
 }
 editor.oninput=store;
 editor.onpaste=e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))};
 editor.ondrop=e=>e.preventDefault();
 function block(){
  const node=getSelection().anchorNode;
  const el=node?.nodeType===1?node:node?.parentElement;
  return editor.contains(el)&&el!==editor?el.closest('div,h2,h3,h4,h5,h6,p'):null
 }
 function reflect(){
  const tag=block()?.localName;
  format.value=Object.hasOwn(formats,tag)?tag:'div';
  if(!advanced)hint()
 }
 editor.onkeyup=editor.onmouseup=editor.onfocus=reflect;
 function command(cmd,arg){
  editor.focus();document.execCommand(cmd,false,arg);reflect();store()
 }
 format.onchange=()=>command('formatBlock',format.value);
 for(const btn of all('[data-cmd]')){
  btn.onmousedown=e=>e.preventDefault();
  btn.onclick=()=>command(btn.dataset.cmd)
 }
 editor.onkeydown=e=>{
  if(e.isComposing||e.shiftKey||e.key!=='Enter')return;
  const tag=block()?.localName;
  if(!tag)return;
  e.preventDefault();
  document.execCommand('insertParagraph');
  command('formatBlock',['h3','h5'].includes(tag)?'h4':'div')
 };
 function hint(){
  find('[data-guidance]').textContent={
   h2:'INT. means indoors, EXT. means outdoors. Try INT. KITCHEN – NIGHT, then press Enter.',
   div:'Describe what we see or hear. Use the present tense.',
   h3:'Type the name of the person speaking. Press Enter for their dialogue.',
   h4:'Write what they say, without quotation marks. Press Enter for action.',
   h5:'A short direction for the actor, like (whispering).',
   h6:'How the scene changes, like CUT TO:'
  }[format.value]
 }
 if(!advanced){
  root.innerHTML=`<div class="simple-writer">
   <div class="write-top"><div data-picker-slot></div><button class="secondary" data-rename>Rename</button><button class="primary" data-action="newStory">＋ New story</button><small>Autosave on</small></div>
   <div class="write-pair">
    <section class="write-card">
     <div class="write-heading"><span>1</span><h2><label for="story-treatment">Story</label></h2><small data-count="story"></small></div>
     <p>Tell the whole story in your own words, from beginning to end.</p>
     <div data-story-slot></div>
    </section>
    <section class="write-card">
     <div class="write-heading"><span>2</span><h2>Screenplay</h2><small data-count="script"></small></div>
     <p>Turn your story into scenes. Choose a line type as you write.</p>
     <div class="write-format"><details><summary>Show example</summary>
      <div><b>Scene heading</b> · INT. KITCHEN – NIGHT<br><b>Action</b> · A kettle whistles. Maya turns off the stove.<br><b>Character</b> · MAYA<br><b>Dialogue</b> · I thought you left.</div>
     </details></div>
     <small data-guidance></small>
     <div data-script-slot></div>
    </section>
   </div>
   <div class="write-bottom"><button class="secondary" data-advanced>More writing tools</button><button class="secondary" data-pdf>Print screenplay / PDF</button></div>
  </div>`;
  find('[data-picker-slot]').append(stories);
  find('[data-story-slot]').append(prose);
  find('[data-script-slot]').append(editor);
  find('.write-format').prepend(format);
  for(const box of [prose,editor]){
   const card=box.closest('.write-card'),toggle=document.createElement('button');
   const name=box===prose?'Story':'Screenplay';
   let pageY=0,native=false;
   toggle.type='button';
   toggle.className='write-fullscreen secondary';
   card.querySelector('.write-heading').append(toggle);
   function display(active){
    card.classList.toggle('writing-full',active);
    toggle.textContent=active?'↙ Exit fullscreen':'⛶ Fullscreen';
    toggle.setAttribute('aria-label',(active?'Exit fullscreen for ':'Fullscreen for ')+name);
    toggle.setAttribute('aria-pressed',String(active))
   }
   function finish(){
    if(!card.classList.contains('writing-full'))return;
    native=false;
    display(false);
    box.focus({preventScroll:true});
    window.scrollTo(0,pageY)
   }
   function exit(){
    if(document.fullscreenElement===card)document.exitFullscreen().catch(finish);
    else finish()
   }
   display(false);
   toggle.onmousedown=e=>e.preventDefault();
   toggle.onclick=async()=>{
    if(card.classList.contains('writing-full')){exit();return}
    pageY=window.scrollY;
    display(true);
    box.focus({preventScroll:true});
    if(document.fullscreenEnabled&&card.requestFullscreen){
     try{await card.requestFullscreen();native=document.fullscreenElement===card}
     catch{/* Keep the viewport-filling editor on browsers without fullscreen access. */}
    }
   };
   card.addEventListener('fullscreenchange',()=>{
    if(document.fullscreenElement===card)native=true;
    else if(native)finish()
   });
   card.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&card.classList.contains('writing-full')){
     e.preventDefault();exit()
    }
   })
  }
  prose.placeholder='Start with your main character. What do they want? What stands in their way?';
  prose.setAttribute('aria-label','Story');
  prose.oninput=()=>{draft.treatment=prose.value;stats();saveDraft()};
  format.value=editor.firstElementChild?.localName==='h2'?'h2':'div';
  format.onchange=()=>{const chosen=format.value;command('formatBlock',chosen)};
  editor.setAttribute('aria-describedby','screenplay-tip');
  find('[data-guidance]').id='screenplay-tip';
  const mark=i=>rememberSection({story:draft.id,pane:i});
  prose.onfocus=()=>mark(treatmentPane);
  editor.onfocus=()=>{mark(0);reflect()};
  find('[data-rename]').onclick=()=>{
   const value=prompt('Story title',draft.title)?.trim();
   if(value){draft.title=value;stories.selectedOptions[0].textContent=value;saveDraft()}
  };
  find('[data-advanced]').onclick=()=>window.writerStudio(root,project,draft,saveDraft,overview,0,true);
  find('[data-pdf]').onclick=()=>window.print();
  mark(resumePane===0?0:treatmentPane);hint();stats();
  return
 }
 find('[data-simple]').onclick=()=>window.writerStudio(root,project,draft,saveDraft,overview,pane);
 function show(i){
  rememberSection({story:draft.id,pane:i});
  if(i===0)format.value=editor.firstElementChild?.localName==='h2'?'h2':'div';
  pane=i;editor.hidden=i!==0;cover.hidden=i!==1;treatment.hidden=i!==treatmentPane;plan.hidden=i<2||!treatment.hidden;
  find('.ws-format').hidden=i!==0;
  find('.ws-tools').hidden=i!==0;
  for(const b of all('[data-pane]'))b.classList.toggle('chosen',+b.dataset.pane===i);
  ui.classList.remove('expanded');
  updateTitle(draft.title);
  desk.classList.toggle('planning',!plan.hidden);
  if(!treatment.hidden)fit();
  if(!plan.hidden)window.productionBoard(plan,project,draft,tabs[i],scenes(),()=>{
   draft.screenplay={text:draft.body,html:clean(editor).innerHTML};
   saveDraft()
  },show);
  desk.scrollTop=0;stats()
 }
 for(const b of all('[data-pane]'))b.onclick=()=>show(+b.dataset.pane);
 find('[data-zoom]').onchange=e=>find('.ws-paper').style.zoom=parseInt(e.target.value)/100;
 find('[data-menu]').onclick=()=>{ui.classList.remove('focus-mode');ui.classList.toggle(matchMedia('(max-width:800px)').matches?'expanded':'collapsed')};
 find('[data-tools]').onclick=()=>find('.ws-tools').classList.toggle('fold');
 find('[data-view]').onclick=()=>ui.classList.toggle('focus-mode');
 find('[data-print]').onclick=()=>window.print();
 function menu(text,actions=[]){
  const body=dialog.querySelector('div');body.replaceChildren(text);
  for(const [label,fn] of actions){
   const b=document.createElement('button');b.textContent=label;
   b.onclick=()=>{dialog.close();fn()};body.append(b)
  }
  dialog.showModal()
 }
 find('[data-close]').onclick=()=>dialog.close();
 function download(){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([text()],{type:'text/plain'}));
  a.download=(draft.title||'Script')+(pane===treatmentPane?' - Treatment':'')+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 find('[data-file]').onclick=()=>menu('File',[['Title page',()=>show(1)],[pane===treatmentPane?'Download treatment (.txt)':'Download script (.txt)',download],['Print current view',()=>window.print()],['Project overview',overview]]);
 find('[data-edit]').onclick=()=>menu('Project details',[['Rename project',()=>{ui.classList.remove('collapsed','focus-mode');ui.classList.add('expanded');title.select()}],['Cast & Crew',()=>show(5)],['Comments',()=>show(11)]]);
 find('[data-help]').onclick=()=>menu('Select a line and choose its screenplay format. Enter after a character starts dialogue. Use Shift + Enter for a line break. View toggles focus mode. Use the sidebar for production tools and project settings.');
 find('.ws-share').onclick=async()=>{
  if(!navigator.share)return menu('Share a copy',[[pane===treatmentPane?'Download treatment':'Download script',download]]);
  try{await navigator.share({title:draft.title,text:text()})}catch(e){if(e.name!=='AbortError')menu('Sharing unavailable',[['Download script',download]])}
 };
 ui.refreshPane=()=>{
  const y=desk.scrollTop;
  show(pane);
  desk.scrollTop=y
 };
 find('[data-refresh-pane]').onclick=()=>document.getElementById('brandTitle').click();
 show(Number.isInteger(resumePane)&&tabs[resumePane]?resumePane:0)
};
