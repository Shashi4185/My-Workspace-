const topicTests=(()=>{
function shuffle(items){
 for(let i=items.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[items[i],items[j]]=[items[j],items[i]]}
 return items
}
function topic(t){
 const key=topicKey(t.text).replace(/^python(?=tuples$|sets$|functions$|dictionaries$)/,'');
 return [...genAiSeed.completed,...genAiSeed.remaining].findIndex(name=>topicKey(name)===key)
}
function extra(options){
 const n=Number(options[0]);
 const pool=Number.isSafeInteger(n)?[n+2,n-2,n+3,n+4].map(String):['None of these','TypeError','ValueError','No output'];
 return pool.find(x=>!options.some(v=>String(v).toLowerCase()===x.toLowerCase()))
}
function questions(t){
 const unit=curriculum.find(t);if(unit)return curriculum.quiz(unit);
 const k=topic(t);
 if(k===10)return practice.choices(k).flatMap((row,j)=>[row,practice.challenge(k,j)]);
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
 const mixed=shuffle(rows.map(row=>[...row,extra(row.slice(1))]));
 practice.choices(k).forEach((row,j)=>mixed[j*4]=row);
 for(let j=0;j<5;j++)mixed[2*j+1]=practice.challenge(k,j);
 return mixed
}

function ordered(p){
 if(p.id!=='career')return [];
 return p.tasks.filter(t=>t.roadmapTopic||t.learningTopic).sort((a,b)=>(a.roadmapOrder??Infinity)-(b.roadmapOrder??Infinity))
}
function codeRow(row){return row[2]==='python'&&Array.isArray(row[3])}
// Upgrade unanswered slots on old quizzes, keeping every saved choice and draft.
function upgrade(t){
 const test=t.activeTest,k=topic(t);
 if(test?.rows?.length===10&&!t.testScores?.length&&curriculum.find(t)&&
    test.rows.some(r=>r[0].startsWith('Which concept fits this requirement?'))){
  const fresh=questions(t);
  let changed=false;
  test.rows.forEach((row,i)=>{
   if(test.answers?.[i]!=null||row[0]===fresh[i][0])return;
   if(!row[0].startsWith('Which concept fits this requirement?')&&!row[0].startsWith('Given a nonempty list x of integers representing '))return;
   test.rows[i]=fresh[i];changed=true;
   if(test.checks)delete test.checks[i];
  });
  if(changed)t.firstPrompts=test.rows.map(row=>row[0]);
  return changed
 }
 if(k===10&&test?.rows?.length===10&&!t.testScores?.length&&
    test.rows.some(r=>r[0].startsWith('What does this print?')&&r[0].includes('v = {x,y,x,x+y}'))){
  const fresh=questions(t);
  let changed=false;
  test.rows.forEach((row,i)=>{
   if(test.answers?.[i]!=null||row[0]===fresh[i][0])return;
   test.rows[i]=fresh[i];changed=true;
   if(test.checks)delete test.checks[i];
  });
  if(changed)t.firstPrompts=test.rows.map(row=>row[0]);
  return changed
 }
 if(!test||k<0||test.rows.length!==10||test.rows.filter(codeRow).length>=5)return false;
 const rows=test.rows;
 const used=new Set(rows.map(row=>row[0]));
 const pool=Array.from({length:5},(_,j)=>practice.challenge(k,j)).filter(row=>!used.has(row[0]));
 let count=rows.filter(codeRow).length,changed=false;
 for(const i of [1,3,5,7,9,0,2,4,6,8]){
  if(count>=5||!pool.length)break;
  if(codeRow(rows[i])||test.answers?.[i]!=null)continue;
  rows[i]=pool.shift();count++;changed=true;
 }
 if(changed&&!t.testScores?.length)t.firstPrompts=rows.map(row=>row[0]);
 return changed
}
function isLesson(t){return t.roadmapTopic||t.learningTopic}
function isPython(p,t){return !!p.roadmap&&t.roadmapOrder<=p.roadmap.pythonTopics}
function remaining(p){
 const lessons=ordered(p).filter(t=>isPython(p,t));
 return {lessons,tests:lessons.filter(t=>t.done&&!t.testScores?.length),tasks:p.tasks.filter(t=>!isLesson(t)&&!t.done&&t.pythonTask!==false)}
}
function finished(p){
 const {lessons,tests,tasks}=remaining(p);
 return !!p.roadmap&&lessons.length===p.roadmap.pythonTopics&&lessons.every(t=>t.done)&&!tests.length&&!tasks.length
}
function next(p){
 const all=ordered(p).filter(t=>!t.legacyGroup);
 if(!p.roadmap)return all.find(t=>!t.done);
 return all.find(t=>isPython(p,t)&&!t.done)||remaining(p).tests[0]||(finished(p)?all.find(t=>!t.done):undefined)
}
function needsTest(t){return !!(t&&(t.done||t.lessonFinished||t.activeTest||t.testRequest))}
function eligible(p,t){
 return !!(t&&p.id==='career'&&isLesson(t)&&needsTest(t)&&(t.done||t.legacyGroup&&(t.activeTest||t.testRequest)||next(p)===t)&&(!p.roadmap||isPython(p,t)||finished(p)))
}
function step(p){
 const t=next(p);
 if(t)return needsTest(t)?'Complete the '+t.text+' test':t.text;
 if(p.roadmap&&!finished(p))return 'Finish remaining Python tasks';
 return p.roadmap?'Roadmap complete':'Continue to the next phase'
}
function tasks(p){
 const lessons=ordered(p),current=next(p),tracked=lessons.filter(t=>!t.legacyGroup);
 const manual=p.tasks.filter(t=>p.id!=='career'||!isLesson(t));
 const checks=manual.map(t=>`<label class="todo-line"><input type="checkbox" data-task="${escapeHTML(t.id)}" ${t.done?'checked':''}><span>${escapeHTML(t.text)}</span></label>`).join('');
 if(!lessons.length)return checks;
 const {tests,tasks}=remaining(p);
 return `<div class="path-summary"><span>${tracked.filter(t=>t.testScores?.length).length} of ${tracked.length} tests submitted</span><span>${finished(p)?'Python complete':tests.length+' earlier tests due · '+tasks.length+' tasks left'}</span></div>
 ${[...new Set(lessons.map(t=>t.phase))].map(phase=>{
 const group=lessons.filter(t=>t.phase===phase);
 return `<details class="course-phase" id="phase-${phase||0}" ${group.includes(current)||!phase?'open':''}><summary>${phase?String(phase).padStart(2,'0')+' · '+escapeHTML(curriculum.names[phase-1]):phase===0?'Previous combined lessons':'Other lessons'} <small>${group.filter(t=>t.testScores?.length).length}/${group.length}</small></summary><div class="path-grid">${group.map(t=>{
  const i=lessons.indexOf(t);
  const active=t===current,done=t.done&&!!t.testScores?.length,due=eligible(p,t)&&!done;
  const state=t.legacyGroup&&!done&&!due?'Saved notes':done?'Complete':due?'Test due':active?'Current':'Locked';
  const icon=done?'✓':state==='Locked'?'<svg width="16" height="18" viewBox="0 0 16 18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2" y="8" width="12" height="9" rx="2"/><path d="M5 8V5a3 3 0 0 1 6 0v3"/></svg>':String(i+1).padStart(2,'0');
  const action=t.legacyGroup||done||due||active?'aria-haspopup="dialog" data-notes="'+p.tasks.indexOf(t)+'"':active?'data-jump-lesson':'';
  const tag=action?'button':'div';
  return `<${tag} ${action} class="path-unit ${active?'is-current':''} ${done?'is-done':due?'is-due':''}"><span class="path-icon">${icon}</span><span><strong>${escapeHTML(t.text)}</strong><small>${state}${done?' · '+t.testScores.at(-1)+'%':''}${done||due||active?' · Notes &amp; examples':''}</small></span></${tag}>`
 }).join('')}</div></details>`}).join('')}${manual.length?'<h3>Practice tasks</h3>'+checks:''}`
}

function available(t){return !!t.activeTest||(!t.testScores?.length&&!t.testsStarted&&(topic(t)>=0||!!curriculum.find(t)))}
function requestInfo(p){
 const t=p.tasks.find(x=>x.testRequest&&eligible(p,x));
 if(!t)return null;
 return {id:t.testRequest,topic:t.text,previous:t.firstPrompts||[],retake:!!(t.testScores?.length||t.testsStarted)}
}
function accuracy(p){
 if(p.id!=='career')return '';
 // Each submitted test has ten equally weighted questions. The assessment
 // timeline also contains external assessments, so use the task scores only.
 const results=[];
 let correct=0,attempts=0;
 for(const t of ordered(p)){
  const scores=(t.testScores||[]).filter(n=>Number.isInteger(n)&&n>=0&&n<=100&&n%10===0);
  if(!scores.length)continue;
  const hits=scores.reduce((sum,n)=>sum+n/10,0);
  attempts+=scores.length;
  correct+=hits;
  results.push(`<li><div><strong>${escapeHTML(t.text)}</strong><br><small>${hits} / ${scores.length*10} correct · Latest ${scores.at(-1)/10} / 10</small></div><strong>${rate(hits,scores.length)}%</strong></li>`);
 }
 function rate(hits,count){return Math.round(hits*100/count)/10}
 const percent=attempts?rate(correct,attempts):0;
 return `<section class="section card accuracy" id="accuracy" aria-labelledby="accuracyTitle">
 <h2 id="accuracyTitle">Accuracy</h2>
 <div class="accuracy-summary"><div class="accuracy-ring" style="--score:${percent}%"><strong>${attempts?percent+'%':'—'}</strong></div>
 <div>${attempts?`<strong>${correct} / ${attempts*10} correct</strong><p class="muted">${attempts} submitted ${attempts===1?'test':'tests'} · ${attempts*10-correct} incorrect</p>`:'<strong>No submitted tests yet</strong><p class="muted">Submit a test to see your accuracy.</p>'}
 <small>Every submitted answer counts, including retakes.</small></div></div>
 ${attempts?`<details><summary>Accuracy by lesson (${results.length})</summary><ul>${results.join('')}</ul></details>`:''}</section>`
}
function panel(p){
 if(p.id!=='career')return '';
 const current=next(p),request=requestInfo(p);
 const ready=ordered(p).filter(t=>eligible(p,t)).sort((a,b)=>Number(b===current)-Number(a===current)||Number(!!a.testScores?.length)-Number(!!b.testScores?.length));
 const message=request?'Create a mixed GenAI developer test with Python coding exercises with 10 original questions about '+request.topic+'. Every question must exercise this exact topic. Vary the formats across debugging, selecting an approach, predicting behavior, correcting mistakes and applied scenarios. Each coding challenge must solve a real problem in this topic. Avoid generic list operations with renamed inputs. Avoid paraphrasing or changing inputs of these earlier exercises: '+JSON.stringify([...request.previous,...(p.tasks.find(t=>t.testRequest===request.id)?.pastQuestions||[])])+'. Return only a JSON array with five [question, correct answer, wrong answer, wrong answer, wrong answer] rows at positions 1, 3, 5, 7 and 9 and five coding rows at positions 2, 4, 6, 8 and 10 formatted [question, sample Python solution, "python", [[input, expected],[input, expected],[input, expected]]]. Each coding question must use def solve(x) with one argument and a returned number, string or list. Use simple Python 3 compatible with Skulpt. No markdown.':'';
 return '<section class="section card" aria-labelledby="testsTitle"><h2 id="testsTitle">Tests</h2>'+
 (current?'<div class="lesson-check"><strong>Current · '+escapeHTML(current.text)+'</strong>'+(needsTest(current)?'<p>Submit all 10 answers to continue. Any score counts.</p>':'<p>Finish the lesson first. The next topic unlocks after you submit this test.</p><button type="button" class="primary" id="finishLesson">Mark lesson finished</button>')+'</div>':p.roadmap&&!finished(p)?'<p>Complete your remaining practice tasks to finish Python.</p>':'')+
 (request?'<div class="card" role="status"><strong>'+escapeHTML(request.topic)+' · Test requested</strong><p id="requestSync">Copy the prompt into ChatGPT, then paste its reply below. You can also receive a test through the private app with shared Firebase sync.</p><p hidden id="testPrompt">'+escapeHTML(message)+'</p><div class="actions"><button type="button" class="primary" id="copyTestPrompt">Copy request</button><button type="button" class="secondary" id="cancelTestRequest">Cancel request</button></div><label>ChatGPT reply<textarea id="testReply" rows="3" placeholder="Paste the question array here"></textarea></label><button class="primary" id="loadTest" type="button">Load test</button><p role="alert" id="testError"></p></div>':'')+
 '<div id="quizList">'+(ready.map(t=>{
 const scores=t.testScores||[],canStart=available(t);
 const label=t.testRequest?'Requested':t.activeTest?(t.activeTest.started?'Resume test':'Start new test'):canStart?'Start test':scores.length||t.testsStarted?'Request retake':'Request test';
 return '<div class="actions" style="margin-block:12px"><strong style="flex:1;min-width:10rem">'+(t===current?'Current · ':'')+escapeHTML(t.text)+'</strong><span class="muted">'+(scores.length?'Latest '+scores.at(-1)+'% · Best '+Math.max(...scores)+'%':t.activeTest?'10 questions':'5 choice · 5 coding')+'</span><button class="'+(t===current?'primary':'secondary')+'" type="button" data-quiz="'+p.tasks.indexOf(t)+'" '+(!canStart&&request?'disabled':'')+'>'+label+'</button></div>'
 }).join('')||(p.roadmap?'':'<p class="muted">Import the roadmap to start your first test.</p>'))+'</div><div id="quizBody"></div></section>'
}
function refresh(p){
 save();open(p.id);$('#testsTitle')?.scrollIntoView({block:'start'});window.nnpChatGPT?.sync()
}
function bind(p){
 const list=$('#quizList'),body=$('#quizBody');
 if(!list||p.id!=='career')return;
 document.querySelectorAll('.roadmap-phases a').forEach(link=>link.onclick=()=>{const section=$(link.hash);if(section)section.open=true});
 const jump=()=>$('#testsTitle')?.scrollIntoView({block:'start'});
 document.querySelectorAll('[data-jump-lesson], [data-review-test]').forEach(b=>b.onclick=jump);
 document.querySelectorAll('[data-notes]').forEach(b=>b.onclick=()=>{
  const i=Number(b.dataset.notes),t=p.tasks[i];
  if(!t.legacyGroup&&!eligible(p,t)&&t!==next(p))return;
  lessonNotes.show(p,t,topic(t),b,()=>{
   if(!needsTest(t))return jump();
   const target=list.querySelector('[data-quiz="'+i+'"]');
   if(!target||list.hidden)return body.scrollIntoView({block:'start'});
   target.scrollIntoView({block:'center'});target.focus();
  });
 });
 const finish=$('#finishLesson');
 if(finish)finish.onclick=()=>{
  const t=next(p);if(!t||needsTest(t))return;
  t.lessonFinished=true;p.next=step(p);refresh(p)
 };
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
    if(rows.some((r,i)=>codeRow(r)!==(i%2===1)))throw Error();
    for(const row of rows){
     if(row[2]==='python'&&Array.isArray(row[3])){
      if(row.length!==4||typeof row[0]!=='string'||!row[0].trim()||typeof row[1]!=='string'||JSON.stringify(row).length>3500||row[3].length!==3||row[3].some(c=>!Array.isArray(c)||c.length!==2)||seen.has(key(row[0])))throw Error();
      seen.add(key(row[0]));continue
     }
     if(!Array.isArray(row)||row.length!==5||row.some(v=>typeof v!=='string'||!v.trim()||v.length>650)||new Set(row.slice(1).map(v=>v.trim().toLowerCase())).size!==4||seen.has(key(row[0])))throw Error();
     seen.add(key(row[0]))
    }
    task.activeTest={rows};
    delete task.testRequest;
    refresh(p)
   }catch{$('#testError').textContent='Alternate 5 four-choice questions and 5 Python challenges with 3 cases each. Check for duplicates or invalid JSON.'}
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
 if(upgrade(task))save();
 const rows=task.activeTest.rows;
 if(!task.activeTest.started){
  task.activeTest.started=true;
  task.testsStarted=Math.max(task.testsStarted||0,task.testScores?.length||0)+1;
  save()
 }

 const test=task.activeTest;
 const total=rows.length;
 if(total!==10)return;
 test.answers??=Array(total).fill(null);
 test.order??=rows.map(()=>shuffle([0,1,2,3]));
 const answers=test.answers;
 const coding=i=>codeRow(rows[i]);
 const modeFor=i=>rows[i][4]||(topic(task)===5?'':topic(task)===10?'expression':'snippet');
 const reports={},checks={};
 const countCode=rows.filter(codeRow).length;
 const graded=test.checks??={};
 const answered=i=>coding(i)?typeof answers[i]==='string'&&answers[i].trim()&&typeof graded[i]==='boolean':Number.isInteger(answers[i])&&answers[i]>=0&&answers[i]<4;
 function editor(){
  const [q,,,cases]=rows[index],mode=modeFor(index);
  const input=cases[0][0],output=cases[0][1];
  const setText=items=>items.length?'{'+items.join(', ')+'}':'set()';
  const given=mode==='sets'||mode==='subset'?'a = '+setText(input[0])+'\nb = '+setText(input[1]):'x = '+JSON.stringify(input);
  const expected=mode==='sets'?setText(output):mode==='subset'?(output?'True':'False'):JSON.stringify(output);
  const guide=mode==='snippet'?'Use <code>x</code> as the input. Enter an expression or write several lines and assign the answer to <code>result</code>.':mode?'Write a Python expression using the inputs below. No function definition needed.':'Define <code>solve(x)</code> and return your answer.';
  const example=mode?given+'\nExpected: '+expected:'solve('+JSON.stringify(input)+') → '+expected;
  return `<div class="code-card"><div class="code-badge" aria-hidden="true">&lt;/&gt;</div><small>PYTHON · WRITE CODE</small>
  <h3 tabindex="-1" id="codePrompt">${escapeHTML(q)}</h3><p>${guide}</p>
  <pre>${escapeHTML(example)}</pre>
  <div class="py-workbench">
   <div class="py-bar"><span>answer.py</span><button type="button" data-preview>▷ Run Python</button></div>
   <div class="py-edit"><pre data-lines aria-hidden="true"></pre><pre data-highlight aria-hidden="true"></pre>
   <textarea aria-label="Python code" wrap="off" spellcheck="false" autocorrect="off" autocapitalize="off" maxlength="3000" rows="7" placeholder="${mode==='snippet'?'# Use x here':mode?'Your expression':'def solve(x):&#10;    # Write your code here'}">${escapeHTML(answers[index]??'')}</textarea></div>
   <div class="py-bar">Terminal</div>
   <pre class="python-console" data-console aria-label="Python interpreter output" aria-live="polite">${escapeHTML(reports[index]??'')}</pre>
  </div>
  <div class="code-run"><button class="secondary" type="button" data-run>Check answer</button><span role="status">${answered(index)?graded[index]?'All checks passed.':'Not all checks passed.':'Check your answer before submitting.'}</span></div>
  <details data-cases ${checks[index]?'':'hidden'}><summary>Grading details</summary><pre>${escapeHTML(checks[index]||'')}</pre></details></div>`
 }
 let index=rows.findIndex((_,i)=>!answered(i));
 if(index<0)index=total-1;
 list.hidden=true;
 body.innerHTML='<form class="test-stage"><div class="test-top"><strong>'+escapeHTML(task.text)+'</strong><button type="button" class="secondary" data-close>Save & exit</button></div><div class="test-page"></div></form>';
 const form=body.querySelector('form'),page=form.querySelector('.test-page');
 form.querySelector('[data-close]').onclick=()=>{save();body.replaceChildren();list.hidden=false;btn.textContent='Resume test';btn.focus();window.nnpChatGPT?.sync()};
 let reviewing=false,start=null;
 function jumpTo(i){
  if(i<0||i>=total)return;
  index=i;draw()
 }
 function state(i){
  return answered(i)?'Answered':coding(i)&&answers[i]?.trim()?'Check answer':'Unanswered'
 }
 function updateNumbers(){
  page.querySelectorAll('[data-number]').forEach((button,i)=>{
   button.classList.toggle('is-answered',!!answered(i));
   button.setAttribute('aria-label','Question '+(i+1)+', '+(coding(i)?'write Python code':'multiple choice')+', '+state(i))
  })
 }
 function review(){
  reviewing=true;start=null;
  const left=rows.filter((_,i)=>!answered(i)).length;
  page.innerHTML=`<h3 tabindex="-1">All questions · ${total-left}/${total} answered</h3>
   <p class="muted">${left?'Select a question to finish or change your answer. Use Check answer for every coding question before submitting.':'Review your answers or submit your test.'}</p>
   <div class="quiz-summary">${rows.map(([prompt,...choices],i)=>{
    if(!coding(i)&&choices.length===3)choices.push(extra(choices));
    const reply=coding(i)?answers[i]:choices[answers[i]];
    return `<button type="button" data-review="${i}"><span class="review-heading"><strong>Question ${i+1}${coding(i)?' · Write code':' · Multiple choice'}</strong><span class="${answered(i)?'ready':''}">${state(i)}</span></span><span class="review-prompt">${escapeHTML(prompt)}</span>${reply!=null?'<span class="review-answer">Your answer · '+escapeHTML(reply)+'</span>':''}</button>`
   }).join('')}</div>
   <div class="test-actions"><button type="button" class="secondary" data-return>Back to question</button><button class="primary" type="submit" ${left?'disabled':''}>Submit test</button></div>`;
  page.querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>jumpTo(Number(b.dataset.review)));
  page.querySelector('[data-return]').onclick=()=>jumpTo(index);
  page.querySelector('h3').focus({preventScroll:true});body.scrollIntoView({block:'start'});
 }
 page.addEventListener('touchstart',e=>{
  start=!reviewing&&e.touches.length===1&&!e.target.closest('textarea,button,input,select,a')?e.touches[0]:null
 },{passive:true});
 page.addEventListener('touchcancel',()=>{start=null});
 page.addEventListener('touchend',e=>{
  const from=start;start=null;
  if(!from||e.touches.length||reviewing)return;
  const end=e.changedTouches[0],dx=end.clientX-from.clientX,dy=end.clientY-from.clientY;
  if(Math.abs(dx)<55||Math.abs(dx)<1.6*Math.abs(dy))return;
  if(e.cancelable)e.preventDefault();
  if(dx<0&&index===total-1)review();else jumpTo(index+(dx<0?1:-1))
 },{passive:false});
 function draw(){
  reviewing=false;start=null;
  const [question,...options]=rows[index];
  const isCode=coding(index);
  if(!isCode&&options.length===3)options.push(extra(options));
  const [title,...code]=question.split('\n');
  const last=index===total-1;
  page.innerHTML=`<div class="test-count">Question ${index+1} of ${total} · ${isCode?'Write Python code':'Multiple choice'}</div>
  <div class="quiz-numbers" role="group" aria-label="Jump to question">${rows.map((_,i)=>`<button type="button" data-number="${i}" data-format="${coding(i)?'code':'choice'}" ${i===index?'aria-current="step"':''}><span>${i+1}</span><small>${coding(i)?'Code':'Choice'}</small></button>`).join('')}</div>
  <div class="quiz-guide"><span>${total-countCode} choice · ${countCode} coding</span><button type="button" data-all>All questions</button></div>
  <div class="test-rays">${isCode?editor():`<h3 tabindex="-1" id="questionText">${escapeHTML(title)}${code.length?'<code>'+escapeHTML(code.join('\n'))+'</code>':''}</h3>
  <div class="test-options" role="radiogroup" aria-labelledby="questionText">${test.order[index].map((value,i)=>`<label class="test-choice"><input type="radio" name="answer" value="${value}" ${answers[index]===value?'checked':''}><b>${'ABCD'[i]}</b><span>${escapeHTML(options[value])}</span></label>`).join('')}</div>`}</div>
  <div class="test-actions"><button type="button" class="secondary" data-prev ${index===0?'disabled':''}>Previous</button><button class="primary" type="button" data-next>${last?'Review answers':'Next question'}</button></div>`;
  updateNumbers();
  page.querySelectorAll('[data-number]').forEach(b=>b.onclick=()=>jumpTo(Number(b.dataset.number)));
  page.querySelector('[data-all]').onclick=review;
  page.querySelector('[data-next]').onclick=()=>last?review():jumpTo(index+1);
  if(isCode){
   const input=page.querySelector('textarea'),run=page.querySelector('[data-run]'),status=page.querySelector('[role=status]');
   const i=index;
   const terminal=page.querySelector('[data-console]');
   const preview=page.querySelector('[data-preview]');
   const details=page.querySelector('[data-cases]');
   const gutter=page.querySelector('[data-lines]'),mirror=page.querySelector('[data-highlight]');
   function paint(){
    const code=input.value;
    gutter.textContent=code.split('\n').map((_,n)=>n+1).join('\n');
    const parts=code.split(/(#[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b\d+(?:\.\d+)?\b|[()[\]{}]|\b[a-zA-Z_]\w*\b)/g);
    mirror.innerHTML=parts.map((word,n)=>{
     if(n%2===0)return escapeHTML(word);
     const kind=/^#/.test(word)?'comment':/^["']/.test(word)?'string':/^\d/.test(word)?'number':/^[()[\]{}]/.test(word)?'bracket':/^(def|return|if|else|elif|for|in|while|import|from|class|and|or|not|True|False|None)$/.test(word)?'keyword':/^\s*\(/.test((parts[n+1]||'')+(parts[n+2]||''))?'call':'name';
     return '<span class="py-'+kind+'">'+escapeHTML(word)+'</span>'
    }).join('')+'\n';
    input.onscroll()
   }
   input.onscroll=()=>{mirror.scrollTop=gutter.scrollTop=input.scrollTop;mirror.scrollLeft=input.scrollLeft};
   paint();
   async function showOutput(code){
    const data=await pythonRunner.run(code,[rows[i][3][0]],modeFor(i)||'script');
    if(!input.isConnected||input.value!==code||task.activeTest!==test)return {};
    const output=data.output||'';
    terminal.textContent=reports[i]=data.error?output+(output&&!output.endsWith('\n')?'\n':'')+data.error:output;
    terminal.scrollTop=terminal.scrollHeight;
    return data
   }
   preview.onclick=async()=>{
    const code=input.value;
    if(!code.trim()){input.focus();status.textContent='Enter Python code first.';return}
    preview.disabled=run.disabled=true;
    status.textContent='Running Python…';
    try{
     const data=await showOutput(code);
     if(!input.isConnected||input.value!==code||task.activeTest!==test)return;
     const output=data.output||'';
     status.textContent=data.error?(/\btype\s*\[/.test(code)?'Use type(x) to inspect the type. Square brackets request indexing.':'Python stopped with an error.'):data.truncated?'Output truncated at 32,000 characters.':output?'Output only. Use Check answer to grade.':'No output. Use print(...) to display a value.';
    }catch(error){status.textContent=error.message}
    finally{preview.disabled=run.disabled=false}
   };
   input.oninput=()=>{
    paint();delete reports[i];delete checks[i];details.hidden=true;details.open=false;terminal.textContent='';
    answers[i]=input.value;delete graded[i];updateNumbers();status.textContent='Run Python to see output, then check your answer.';save();
   };
   input.onkeydown=e=>{
    if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();input.setRangeText('    ',input.selectionStart,input.selectionEnd,'end');input.oninput()}
   };
   run.onclick=async()=>{
    const code=input.value;
    if(!code.trim()){input.focus();status.textContent='Enter your answer first.';return}
    preview.disabled=run.disabled=true;status.textContent='Running checks…';
    try{
     if(!(i in reports))await showOutput(code);
     const result=await pythonRunner.run(practice.source(code,modeFor(i)),rows[i][3]);
     if(!input.isConnected||input.value!==code||task.activeTest!==test)return;
     const lines=result.output?['Printed output',result.output]:[];
     if(result.values)rows[i][3].forEach(([x,expected],n)=>{
      const actual=result.values[n],same=JSON.stringify(actual)===JSON.stringify(expected);
      lines.push('Case '+(n+1)+(same?' · Passed':' · Failed')+'\nInput     '+JSON.stringify(x)+'\nExpected  '+JSON.stringify(expected)+'\nActual    '+JSON.stringify(actual));
     });
     else lines.push(result.message);
     details.querySelector('pre').textContent=checks[i]=lines.join('\n\n');
     details.hidden=false;details.open=false;
     answers[i]=code;graded[i]=result.ok;updateNumbers();
     status.textContent=result.ok?'All checks passed.':'Not yet correct. See grading details.';
     save()
    }catch(error){status.textContent=error.message}
    finally{preview.disabled=run.disabled=false}
   };
  }
  page.querySelector('[data-prev]').onclick=()=>{if(index>0){index--;draw()}};
  page.querySelector('h3').focus({preventScroll:true});
  body.scrollIntoView({block:'start'});
 }
 form.onchange=e=>{
  if(e.target.name!=='answer')return;
  answers[index]=Number(e.target.value);
  updateNumbers();
  save();
 };
 draw();
 form.onsubmit=event=>{
 event.preventDefault();
 if(!reviewing||task.activeTest!==test||!eligible(p,task))return;
 if(answers.length!==10||rows.some((_,i)=>!answered(i)))return;
 const right=i=>coding(i)?graded[i]:answers[i]===0;
 const correct=rows.filter((_,i)=>right(i)).length;

 const score=Math.round(correct*100/rows.length);
 (task.testScores??=[]).push(score);
 (p.learningAssessments??=[]).unshift({topic:task.text,score,date:new Date().toISOString()});
 if(task.testScores.length>1||!task.firstPrompts)(task.pastQuestions??=[]).push(...rows.map(r=>r[0]));
 delete task.activeTest;
 if(!task.done){
  task.done=true;
  logStreak(p);

  p.history.unshift(new Date().toLocaleString()+' — '+task.text+' completed · '+score+'%');
 }
 p.next=step(p);
 save();open(p.id,true);
 const newList=$('#quizList');newList.hidden=true;
 const result=$('#quizBody');
 result.innerHTML=`<div class="test-review"><h3 tabindex="-1">${escapeHTML(task.text)} · ${correct}/10 correct · ${score}%</h3><p>${escapeHTML(p.next)}</p><button type="button" class="primary">Back to tests</button> <a class="accuracy-link" href="#accuracy">View overall accuracy</a>${rows.map(([q,...choices],i)=>{
  if(coding(i))return '<details><summary>'+(i+1)+'. Python · '+(right(i)?'Correct':'Review')+'</summary><p>'+escapeHTML(q)+'</p>Your code<pre>'+escapeHTML(answers[i])+'</pre>Example solution<pre>'+escapeHTML(choices[4]||(modeFor(i)==='snippet'?practice.sample(choices[0]):choices[0]))+'</pre></details>';
  if(choices.length===3)choices.push(extra(choices));
  const ok=answers[i]===0;
  return '<details><summary>'+(i+1)+'. '+(ok?'✓ Correct':'Review')+'</summary><pre>'+escapeHTML(q)+'</pre><p>Your answer: '+escapeHTML(choices[answers[i]])+'</p>'+(ok?'':'<strong>Correct answer: '+escapeHTML(choices[0])+'</strong>')+'</details>'
 }).join('')}</div>`;
 result.querySelector('button').onclick=()=>{result.replaceChildren();newList.hidden=false;jump()};
 result.querySelector('h3').focus();result.scrollIntoView({block:'start'});
 window.nnpChatGPT?.sync();
 };
 body.scrollIntoView({block:'start'});
 };
}
return {accuracy,panel,bind,questions,upgrade,available,next,tasks,step,needsTest,finished,requestInfo,eligible};
})();
