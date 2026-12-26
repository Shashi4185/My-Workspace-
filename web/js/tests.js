const topicTests=(()=>{
function shuffle(items){
 for(let i=items.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[items[i],items[j]]=[items[j],items[i]]}
 return items
}
function topic(t){
 const key=topicKey(t.text).replace(/^python(?=tuples$|sets$|functions$|dictionaries$)/,'');
 return [...genAiSeed.completed,...genAiSeed.remaining].findIndex(name=>topicKey(name)===key)
}
function questions(t){
 const attempt=t.testsStarted||0;
 let index=0;
 const rows=[];
 function exercise(make){
  const a=11+attempt*40+index++*3+Math.floor(Math.random()*3),b=2+Math.floor(Math.random()*7);
  let [code,value,...wrong]=make(a,b,a+b);
  // Alternate tracing a program with debugging a proposed output.
  if(attempt%2 && !code.startsWith('?')){
   const guess=typeof value==='number'?shuffle([value,value+b,value-1])[0]:shuffle([value,...wrong])[0];
   const matches=String(guess)===String(value);
   if(index%2===0){
    const result=matches?'Matches the prediction':'Prints '+value;
    const alternative=matches?'Prints '+(wrong.find(v=>String(v)!==String(value))??(value+1)):'Matches the prediction';
    rows.push(['A learner predicts '+guess+'. What actually happens?\n'+code,result,alternative,'An uncaught exception stops the program']);
    return
   }
  }
  const prompt=code.startsWith('?')?code.slice(1):'What does this print?\n'+code;
  const alternatives=new Set([String(value),...wrong.map(String)]);
  if(alternatives.size<3){
   for(const n of shuffle([value+1,value-1,value+b,value*2,a,b]))alternatives.add(String(n))
  }
  rows.push([prompt,...Array.from(alternatives).slice(0,3)])
 }
 const q=exercise;
 const expr=f=>q((a,b,c)=>{const [s,...r]=f(a,b,c);return ['print('+s+')',...r]});
 const group=(...items)=>items.forEach(expr);
 switch(topic(t)){
 case 0:
 group((a,b)=>['int("'+a+'") + '+b,a+b],(a,b)=>['str('+a+') + "'+b+'"',''+a+b,a+b,a*b],
 (a,b)=>['type('+a+' / '+b+').__name__','float','int','str'],a=>['bool("'+a+'")','True','False','TypeError'],
 a=>['type("'+a+'").__name__','str','int','float'],a=>['int('+a+'.9)',a],
 a=>['float("'+a+'")',a+'.0','"'+a+'"','ValueError'],a=>['len(str('+a+'))',String(a).length]);
 q((a,b)=>['x = '+a+'\ny = x\nx = '+b+'\nprint(y)',a,b,a+b]);
 q((a,b)=>['x, y = '+a+', '+b+'\nx, y = y, x\nprint(x)',b,a,a-b]);break;
 case 1:
 group((a,b)=>[a+' % '+b,a%b],(a,b)=>[a+' // '+b,Math.floor(a/b)],(a,b)=>[a+' ** 2',a*a,a*2],
 (a,b)=>[a+' + '+b+' * 2',a+b*2,(a+b)*2],(a,b)=>['('+a+' - '+b+') * 3',(a-b)*3],
 (a,b)=>[a+' & '+b,a&b],(a,b)=>[a+' ^ '+b,a^b],a=>[a+' << 1',a*2],
 (a,b)=>[a+' and '+b,b,a,'True'],(a,b)=>[a+' or '+b,a,b,'True']);break;
 case 2:
 for(const [test,check] of [['x % 2 == 0',x=>x%2===0],['x % 3',x=>x%3],['x > y', (x,y)=>x>y],['not x',()=>false],['x // y >= y',(x,y)=>x>=y*y],['x % y == 1',(x,y)=>x%y===1],['x < y or y > 4',(x,y)=>y>4],['0 < y < x',()=>true],['x & 1',x=>x&1],['x != y and y % 2',(x,y)=>y%2]]){
 q((a,b)=>['x, y = '+a+', '+b+'\nif '+test+':\n    print(x + y)\nelse:\n    print(x - y)',check(a,b)?a+b:a-b,check(a,b)?a-b:a+b,a])}break;
 case 3:
 for(const [seq,calc] of [['range(x)',a=>a*(a-1)/2],['range(1,x+1)',a=>a*(a+1)/2],['range(x,x+y)',(a,b)=>a*b+b*(b-1)/2],['range(x,0,-1)',a=>a*(a+1)/2],['[x,y,x]',(a,b)=>2*a+b],['range(0,x,2)',a=>Math.ceil(a/2)*(Math.ceil(a/2)-1)]]){
 q((a,b)=>['x, y = '+a+', '+b+'\ns = 0\nfor i in '+seq+':\n    s += i\nprint(s)',calc(a,b)])}
 q((a,b)=>['x = '+a+'\nwhile x >= '+b+':\n    x -= '+b+'\nprint(x)',a%b]);
 q((a,b)=>['x = '+a+'\nfor i in range('+b+'):\n    x += i\n    if i == 1: break\nprint(x)',a+1]);
 q((a,b)=>['x = '+a+'\nfor i in range('+b+'):\n    if i == 1: continue\n    x += 2\nprint(x)',a+2*(b-1)]);
 q((a,b)=>['s = 0\nfor i in range('+a+'):\n    for j in range('+b+'):\n        s += 1\nprint(s)',a*b]);break;
 case 4:
 for(const [label,formula,calc] of [
 ['rectangle area','x * y',(x,y)=>x*y],['rectangle perimeter','2*(x+y)',(x,y)=>2*(x+y)],['whole minutes in x seconds','x // 60',x=>Math.floor(x/60)],['last digit','x % 10',x=>x%10],['leftover items','x % y',(x,y)=>x%y],['average rounded down','(x+y)//2',(x,y)=>Math.floor((x+y)/2)],['square area','x*x',x=>x*x],['change after paying y','x-y',(x,y)=>x-y],['minutes to seconds','60*x',x=>60*x],['sum from 1 to x','x*(x+1)//2',x=>x*(x+1)/2]]){
 q((a,b)=>['# '+label+'\nx, y = '+a+', '+b+'\nprint('+formula+')',calc(a,b)])}break;
 case 5:
 case 13:
 for(const [formula,calc] of [['x+y',(x,y)=>x+y],['x-y',(x,y)=>x-y],['x*y',(x,y)=>x*y],['x//y',(x,y)=>Math.floor(x/y)],['x%y',(x,y)=>x%y],['max(x,y)',x=>x],['x**2+y',(x,y)=>x*x+y],['abs(y-x)',(x,y)=>x-y],['x if y%2 else y',(x,y)=>y%2?x:y],['2*x-y',(x,y)=>2*x-y]]){
 q((a,b)=>[(topic(t)===5?'def f(x, y='+b+'):\n    return '+formula+'\nprint(f('+a+'))':'f = lambda x,y: '+formula+'\nprint(f('+a+', '+b+'))'),calc(a,b)])}break;
 case 6:
 case 7:
 case 8:
 case 9:
 case 10:
 case 11:{
 const k=topic(t);
 const specs={
 6:['v.pop()','v.pop(1)','v.index(x)','v.count(x)','sum(v)','min(v)','max(v)','v[-2]','len(v + [x])','sorted(v)[1]'],
 7:['v[1:][0]','v[::-1][0]','sum(v[::2])','sum(v[1:3])','v[:-1][-1]','v[-3:][1]','sum(v[:2])','v[2::-1][-1]','sum(v[1::2])','v[-1:-4:-2][1]'],
 8:['sum([n*2 for n in v])','sum([n for n in v if n>x])','[n**2 for n in v][0]','sum([n+1 for n in v])','len([n for n in v if n==x])','[n-y for n in v][-1]','sum([n for n in v if n!=x])','[n%y for n in v][0]','sum([n for n in v for j in range(2)])','[i+n for i,n in enumerate(v)][2]'],
 9:['v[0]','v[-1]','v.count(x)','v.index(y)','sum(v[:3])','max(v)','min(v)','(v+(x,))[-1]','sum(v[::2])','v[::-1][1]'],
 10:['len(v)','sum(v)','max(v)','min(v)','sum(v-{x})','sum(v & {x,y})','sum(v ^ {x})','len(v.union({x+1}))','sum(v.intersection({x}))','sum(v.difference({y}))'],
 11:['v["a"]','v.get("c",0)','v.get("z",x+y)','sum(v.values())','v.pop("b")','len(v)','max(v.values())','min(v.values())','v.setdefault("d",x-y)','dict(v,a=y)["a"]']
 }[k];
 specs.forEach((s,i)=>q((a,b,c)=>{
 const v=k===9?'(x,y,x,x+y)':k===10?'{x,y,x,x+y}':k===11?'{"a":x,"b":y,"c":x+y}':'[x,y,x,x+y]';
 const vals={
 6:[c,b,0,2,3*a+2*b,b,c,a,5,a],
 7:[b,c,2*a,c,a,a,c,a,b+c,b],
 8:[6*a+4*b,c,a*a,3*a+2*b+4,2,a,b+c,a%b,6*a+4*b,a+2],
 9:[a,c,2,1,2*a+b,c,b,a,2*a,a],
 10:[3,2*c,c,b,b+c,c,b+c,4,a,a+c],
 11:[a,c,c,2*c,b,3,c,b,a-b,b]
 }[k];
 return ['x, y = '+a+', '+b+'\nv = '+v+'\nprint('+s+')',vals[i]]
 }));break}
 case 12:
 group(a=>['" item'+a+' ".strip()','item'+a,'ITEM'+a,'item'],a=>['"id'+a+'".upper()','ID'+a,'id'+a,'Id'+a],
 (a,b)=>['"'+a+':'+b+'".split(":")[1]',b,a,a+b],a=>['"'+a+'"[::-1]',String(a).split('').reverse().join(''),'Error','None'],
 (a,b)=>['"-".join(["'+a+'","'+b+'"])',a+'-'+b,''+a+b,b+'-'+a],
 a=>['"X'+a+'".replace("X","A")','A'+a,'X'+a,a+'A'],
 a=>['"'+a+'!".find("!")',String(a).length],a=>['"'+a+'".zfill(12)',String(a).padStart(12,'0'),a,'Error'],
 (a,b)=>['f"total={'+a+'+'+b+'}"','total='+(a+b),'total='+a+b,a+b],a=>['len("code'+a+'")',4+String(a).length]);break;
 case 14:
 for(const [s,f] of [['sum(map(lambda n:n+1,v))',(x,y)=>2*(x+y)+3],['sum(filter(lambda n:n>x,v))',(x,y)=>x+y],['reduce(lambda a,b:a-b,v)',(x,y)=>-2*y],['list(map(str,v))[1]',(x,y)=>y],['sum(filter(lambda n:n!=y,v))',(x,y)=>2*x+y],['reduce(max,v)',(x,y)=>x+y],['sum(map(lambda n:n*2,v))',(x,y)=>4*(x+y)],['reduce(lambda a,b:a+b,v,10)',(x,y)=>2*(x+y)+10],['list(filter(lambda n:n<x,v))[0]',(x,y)=>y],['list(map(abs,[-x,-y]))[0]',x=>x]]){
 q((x,y)=>['from functools import reduce\nx,y = '+x+','+y+'\nv = [x,y,x+y]\nprint('+s+')',f(x,y)])}break;
 case 15:
 for(const [s,error] of [['x/0','ZeroDivisionError'],['int(str(x)+"z")','ValueError'],['[][x]','IndexError'],['{}[x]','KeyError'],['x+"1"','TypeError'],['x.append(1)','AttributeError'],['next(iter([]), x) + None','TypeError'],['[x].remove(0)','ValueError'],['1//(x-x)','ZeroDivisionError'],['(x,)[-x]','IndexError']]){
 q(a=>['x = '+a+'\ntry:\n    '+s+'\nexcept Exception as e:\n    print(type(e).__name__)',error,...shuffle(['ValueError','KeyError','TypeError','IndexError','AttributeError','ZeroDivisionError'].filter(e=>e!==error)).slice(0,2)])}break;
 case 16:
 for(const [s,f] of [['json.loads(data)["n"]',x=>x],['len(json.dumps(x))',x=>String(x).length],['json.load(StringIO(data)).get("m",y)',(x,y)=>y],['int(file.read())',x=>x],['int(file.read(1))',x=>+String(x)[0]],['file.write(str(y))',(x,y)=>String(y).length],['json.loads(json.dumps([x,y]))[-1]',(x,y)=>y],['file.seek(1)',()=>1],['sum(json.loads("["+str(x)+","+str(y)+"]"))',(x,y)=>x+y],['json.loads(data)["n"]-y',(x,y)=>x-y]]){
 q((x,y)=>['import json\nfrom io import StringIO\nx,y = '+x+','+y+'\ndata = json.dumps({"n":x})\nfile = StringIO(str(x))\nprint('+s+')',f(x,y)])}break;
 case 17:
 for(const [s,f] of [['obj.n',x=>x],['obj.add(y)',(x,y)=>x+y],['Box(y).add(x)',(x,y)=>x+y],['Box.n',()=>1],['obj.add(obj.n)',x=>2*x],['obj.n - Box.n',x=>x-1],['getattr(obj,"n",0)',x=>x],['getattr(obj,"m",y)',(x,y)=>y],['Box(obj.n*y).n',(x,y)=>x*y],['obj.add(-y)',(x,y)=>x-y]]){
 q((x,y)=>['class Box:\n    n = 1\n    def __init__(self,n): self.n = n\n    def add(self,k): return self.n+k\nx,y = '+x+','+y+'\nobj = Box(x)\nprint('+s+')',f(x,y)])}break;
 case 18:
 for(const [mod,s,f] of [['math','isqrt(x)',x=>Math.floor(Math.sqrt(x))],['math','floor(x/y)',(x,y)=>Math.floor(x/y)],['math','ceil(x/y)',(x,y)=>Math.ceil(x/y)],['statistics','median([x,y,0])',(x,y)=>y],['statistics','mode([x,y,x])',x=>x],['operator','mul(x,y)',(x,y)=>x*y],['operator','sub(x,y)',(x,y)=>x-y],['math','prod([x,y])',(x,y)=>x*y],['operator','mod(x,y)',(x,y)=>x%y],['builtins','sum([x,y])',(x,y)=>x+y]]){
 q((x,y)=>[(x%2?'import '+mod+' as m':'from '+mod+' import '+s.split('(')[0])+'\nx,y = '+x+','+y+'\nprint('+(x%2?'m.':'')+s+')',f(x,y)])}break;
 case 19:
 for(const [s,f] of [['next(g)',x=>x],['sum(g)',(x,y)=>2*(x+y)],['next(g); print(next(g))',(x,y)=>y],['list(g)[-1]',(x,y)=>x+y],['max(g)',(x,y)=>x+y],['min(g)',(x,y)=>y],['sum(i*2 for i in g)',(x,y)=>4*(x+y)],['list(g); print(next(g,x-y))',(x,y)=>x-y],['next(g); print(sum(g))',(x,y)=>x+2*y],['next(i for i in g if i>x)',(x,y)=>x+y]]){
 q((x,y)=>['def values():\n    yield x\n    yield y\n    yield x+y\nx,y = '+x+','+y+'\ng = values()\n'+(s.includes(';')?s:'print('+s+')'),f(x,y)])}break;
 case 20:
 for(const [s,f] of [['f(n)+1',v=>v+1],['2*f(n)',v=>2*v],['f(n-1)',v=>v-1],['f(n)+n',(v,n)=>v+n],['f(n*2)',(v,n)=>v+n],['f(n)-3',v=>v-3],['f(f(n))',(v,n)=>2*v-n],['f(n)//2',v=>Math.floor(v/2)],['f(n)%3',v=>v%3],['-f(n)',v=>-v]]){
 q((x,y)=>['def wrap(f):\n    def inner(n): return '+s+'\n    return inner\n@wrap\ndef run(n): return n+'+y+'\nprint(run('+x+'))',f(x+y,x)])}break;
 case 21:
 if(attempt%2){
 for(const item of [
 ['After activating env#, which command shows the Python executable actually in use?', 'python -c "import sys; print(sys.executable)"','python -V','pip list'],
 ['A bare pip points outside env#. Which invocation uses the active Python interpreter?', 'python -m pip install pkg#','pip install pkg# --user','pip freeze pkg#'],
 ['Which command checks for broken dependencies after installing pkg#?', 'python -m pip check','python -m pip freeze','python -m venv --help'],
 ['How do you leave an activated env# while keeping its files?', 'deactivate','pip uninstall env#','venv stop'],
 ['You need an editable install of local project ./pkg#. Which command allows live source edits?', 'pip install -e ./pkg#','pip install -r ./pkg#','pip download ./pkg#'],
 ['Which requirement allows pkg# version 2.4 but excludes 3.0?', 'pkg#>=2,<3','pkg#==2','pkg#>=3'],
 ['Which command lists packages with available upgrades in activated env#?', 'pip list --outdated','pip list --uptodate','pip freeze --all'],
 ['On Linux, how can you run main.py in env# without activating it?', './env#/bin/python main.py','python -m env# main.py','pip run env# main.py'],
 ['Which entry ignores the local env# directory in Git?', 'env#/ in .gitignore','env#/ in requirements.txt','env#/ in pyvenv.cfg'],
 ['Which command downloads pkg# and its dependencies without installing them?', 'pip download pkg#','pip install pkg#','pip show pkg#']
 ])q(a=>item.map((s,i)=>(i?'':'?')+s.replaceAll('#',String(a))))
 break
 }
 for(const [prompt,right,wrong,other] of [
 ['Create an isolated environment named env#','python -m venv env#','python -m pip env#','python -m env# venv'],
 ['Activate env# in Windows PowerShell','.\\env#\\Scripts\\Activate.ps1','source env#/bin/activate','pip activate env#'],
 ['Activate env# in Bash on Linux','source env#/bin/activate','env# activate','pip use env#'],
 ['Install package pkg# in the current interpreter','python -m pip install pkg#','pip add pkg#','python -m venv pkg#'],
 ['Remove installed package pkg#','python -m pip uninstall pkg#','pip delete pkg#','python -m venv pkg#'],
 ['List metadata for pkg#','pip show pkg#','pip list pkg#','pip describe pkg#'],
 ['Install dependencies listed in req#.txt','pip install -r req#.txt','pip install req#.txt','pip freeze > req#.txt'],
 ['Save installed versions to req#.txt','pip freeze > req#.txt','pip check req#.txt','pip install -r req#.txt'],
 ['Pin pkg# to exactly 2.1 in requirements.txt','pkg#==2.1','pkg#>=2.1','pkg#~=2.1'],
 ['Upgrade an installed pkg# to its latest compatible release','pip install --upgrade pkg#','pip upgrade pkg#','pip update pkg#']]){
 q(a=>['?Which command or entry fits?\n'+prompt,right,wrong,other].map(s=>s.replaceAll('#',String(a))))}break;
 case 22:
 for(const [label,s,f] of [['Budget left','x-y',(x,y)=>x-y],['Quiz percentage','y*100//x',(x,y)=>Math.floor(y*100/x)],['Pages for x items','(x+y-1)//y',(x,y)=>Math.ceil(x/y)],['Timer seconds','60*x+y',(x,y)=>60*x+y],['Cart subtotal','x*y',(x,y)=>x*y],['Highest score','max([x,y])',x=>x],['Average rounded down','sum([x,y])//2',(x,y)=>Math.floor((x+y)/2)],['Next circular index','(x+1)%y',(x,y)=>(x+1)%y],['Inventory after restock','x+y',(x,y)=>x+y],['Number of full teams','x//y',(x,y)=>Math.floor(x/y)]]){
 q((x,y)=>['# '+label+'\nx,y = '+x+','+y+'\nprint('+s+')',f(x,y)])}break;
 }
 return shuffle(rows)
}

function ordered(p){
 if(p.id!=='career')return [];
 return p.tasks.filter(t=>t.roadmapTopic||t.learningTopic).sort((a,b)=>(a.roadmapOrder??Infinity)-(b.roadmapOrder??Infinity))
}
function next(p){return ordered(p).find(t=>!t.done)}
function eligible(p,t){return p.id==='career'&&(t.roadmapTopic||t.learningTopic)&&(t.done||next(p)===t)}
function available(t){return !!t.activeTest||(!t.testScores?.length&&!t.testsStarted&&topic(t)>=0)}
function requestInfo(p){
 const t=p.tasks.find(x=>x.testRequest&&eligible(p,x));
 if(!t)return null;
 return {id:t.testRequest,topic:t.text,previous:t.firstPrompts||[],retake:!!(t.testScores?.length||t.testsStarted)}
}
function taskState(p,t){
 if(p.id!=='career'||!(t.roadmapTopic||t.learningTopic))return '';
 return 'disabled title="'+(t.done?'Completed':next(p)===t?'Submit the test to complete':'Finish the current test first')+'"';
}
function panel(p){
 if(p.id!=='career')return '';
 const current=next(p),request=requestInfo(p);
 const ready=ordered(p).filter(t=>eligible(p,t)).reverse();
 const message=request?'Create 10 original multiple-choice questions about '+request.topic+'. Use different scenarios and reasoning. Avoid paraphrasing or changing inputs of these earlier exercises: '+JSON.stringify([...request.previous,...(p.tasks.find(t=>t.testRequest===request.id)?.pastQuestions||[])])+'. Return only a JSON array of 10 arrays [question, correct answer, wrong answer, wrong answer]. No markdown.':'';
 return '<section class="section card" aria-labelledby="testsTitle"><h2 id="testsTitle">Tests</h2>'+
 (current?'<p>Submit all 10 answers for <strong>'+escapeHTML(current.text)+'</strong> to unlock the next topic. Any score counts.</p>':'')+
 (request?'<div class="card" role="status"><strong>'+escapeHTML(request.topic)+' · Test requested</strong><p id="requestSync">Copy the prompt into ChatGPT, then paste its reply below. You can also receive a test through the private app with shared Firebase sync.</p><p hidden id="testPrompt">'+escapeHTML(message)+'</p><div class="actions"><button type="button" class="primary" id="copyTestPrompt">Copy request</button><button type="button" class="secondary" id="cancelTestRequest">Cancel request</button></div><label>ChatGPT reply<textarea id="testReply" rows="3" placeholder="Paste the question array here"></textarea></label><button class="primary" id="loadTest" type="button">Load test</button><p role="alert" id="testError"></p></div>':'')+
 '<div id="quizList">'+(ready.map(t=>{
 const scores=t.testScores||[],canStart=available(t);
 const label=t.testRequest?'Requested':t.activeTest?(t.activeTest.started?'Resume test':'Start new test'):canStart?'Start test':scores.length||t.testsStarted?'Request retake':'Request test';
 return '<div class="actions" style="margin-block:12px"><strong style="flex:1;min-width:10rem">'+(t===current?'Current · ':'')+escapeHTML(t.text)+'</strong><span class="muted">'+(scores.length?'Latest '+scores.at(-1)+'% · Best '+Math.max(...scores)+'%':'10 questions')+'</span><button class="'+(t===current?'primary':'secondary')+'" type="button" data-quiz="'+p.tasks.indexOf(t)+'" '+(!canStart&&request?'disabled':'')+'>'+label+'</button></div>'
 }).join('')||'<p class="muted">Import the roadmap to start your first test.</p>')+'</div><div id="quizBody"></div></section>'
}
function refresh(p){
 save();open(p.id);$('#testsTitle')?.scrollIntoView({block:'start'});window.nnpChatGPT?.sync()
}
function bind(p){
 const list=$('#quizList'),body=$('#quizBody');
 if(!list)return;
 const copy=$('#copyTestPrompt');
 if(copy){
  $('#loadTest').onclick=()=>{
   const request=requestInfo(p);
   if(!request)return;
   const task=p.tasks.find(t=>t.testRequest===request.id);
   try{
    const rows=JSON.parse($('#testReply').value.trim().replace(/^```(?:json)?/i,'').replace(/```$/,''));
    const key=q=>q.trim().toLowerCase().replace(/\d+/g,'#').replace(/\s+/g,' ');
    const seen=new Set([...request.previous,...(task.pastQuestions||[])].map(key));
    if(!Array.isArray(rows)||rows.length!==10)throw Error();
    for(const row of rows){
     if(!Array.isArray(row)||row.length!==4||row.some(v=>typeof v!=='string'||!v.trim()||v.length>650)||new Set(row.slice(1).map(v=>v.trim().toLowerCase())).size!==3||seen.has(key(row[0])))throw Error();
     seen.add(key(row[0]))
    }
    task.activeTest={rows};
    delete task.testRequest;
    refresh(p)
   }catch{$('#testError').textContent='Use 10 new questions with three different choices each. Check for duplicates or invalid JSON.'}
  };

  copy.onclick=async()=>{try{await navigator.clipboard.writeText($('#testPrompt').textContent);copy.textContent='Copied'}catch{$('#testPrompt').hidden=false;copy.textContent='Select and copy the text above'}};
  $('#cancelTestRequest').onclick=()=>{const request=requestInfo(p);if(request){delete p.tasks.find(t=>t.testRequest===request.id).testRequest;refresh(p)}};
 }
 list.onclick=e=>{
 const btn=e.target.closest('[data-quiz]');if(!btn)return;
 const task=p.tasks[btn.dataset.quiz];
 if(!eligible(p,task))return;
 if(!available(task)){
  if(requestInfo(p))return;
  // Older versions retained scores only. Supply representative exercises for those attempts.
  if(!task.firstPrompts&&topic(task)>=0)task.firstPrompts=questions({...task,quiz:null}).map(row=>row[0]);
  task.testRequest=crypto.randomUUID();
  refresh(p);return
 }
 if(!task.activeTest){
  const rows=questions(task);
  task.firstPrompts=rows.map(row=>row[0]);
  task.activeTest={rows};
 }
 const rows=task.activeTest.rows;
 if(!task.activeTest.started){
  task.activeTest.started=true;
  task.testsStarted=Math.max(task.testsStarted||0,task.testScores?.length||0)+1;
  save()
 }

 list.hidden=true;
 body.innerHTML='<form><h3>'+escapeHTML(task.text)+'</h3>'+rows.map(([q,...options],i)=>{
 const order=options.map((_,j)=>j);
 for(let j=order.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[order[j],order[k]]=[order[k],order[j]]}
 return '<fieldset style="border:0;padding:0;margin:1rem 0;min-width:0"><legend style="white-space:pre-wrap">'+(i+1)+'. '+escapeHTML(q)+'</legend>'+order.map(j=>'<label style="display:flex;font-size:1rem;color:inherit;align-items:center;gap:10px;padding:10px 0;cursor:pointer;white-space:pre-wrap"><input style="width:auto;margin:0" type="radio" required name="q'+i+'" value="'+j+'">'+escapeHTML(options[j])+'</label>').join('')+'</fieldset>'
 }).join('')+'<button class="primary" type="submit">Submit test</button> <button type="button" class="secondary">Back to tests</button></form>';
 const form=body.querySelector('form'),back=form.querySelector('[type=button]');
 back.onclick=()=>{body.replaceChildren();list.hidden=false;btn.textContent='Resume test';btn.focus();window.nnpChatGPT?.sync()};
 form.onsubmit=event=>{
 event.preventDefault();
 if(!task.activeTest||!eligible(p,task)||!form.reportValidity())return;
 const answers=new FormData(form);
 let correct=0;
 form.querySelectorAll('fieldset').forEach((field,i)=>{
 const ok=answers.get('q'+i)==='0';if(ok)correct++;
 const note=document.createElement('strong');note.textContent=ok?'Correct':'Correct answer: '+rows[i][1];field.append(note);field.disabled=true;
 });
 const score=Math.round(correct*100/rows.length);
 (task.testScores??=[]).push(score);
 (p.learningAssessments??=[]).unshift({topic:task.text,score,date:new Date().toISOString()});
 if(task.testScores.length>1||!task.firstPrompts)(task.pastQuestions??=[]).push(...rows.map(r=>r[0]));
 delete task.activeTest;
 if(!task.done){
  task.done=true;
  logStreak(p);
  p.next=next(p)?.text||task.suggestedNext||'Continue to the next phase';
  p.history.unshift(new Date().toLocaleString()+' — '+task.text+' completed · '+score+'%');
 }
 save();
 form.querySelector('[type=submit]').remove();form.onsubmit=()=>false;
 const result=form.querySelector('h3');result.textContent=task.text+' · '+correct+'/'+rows.length+' correct · '+score+'%';
 form.dataset.graded='true';
 open(p.id);
 const newList=$('#quizList');newList.hidden=true;
 $('#quizBody').append(form);
 back.onclick=()=>{form.remove();newList.hidden=false;$('#testsTitle').scrollIntoView({block:'start'})};
 result.tabIndex=-1;result.focus();result.scrollIntoView({block:'center'});
 window.nnpChatGPT?.sync();
 };
 body.scrollIntoView({block:'start'});
 };
}
return {panel,bind,questions,available,next,taskState,requestInfo,eligible};
})();
