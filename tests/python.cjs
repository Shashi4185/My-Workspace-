const vm=require('vm'),fs=require('fs'),assert=require('assert');
const read=file=>fs.readFileSync('web/'+file,'utf8');
const practice=vm.runInNewContext(read('js/practice.js')+';practice');
const source=read('js/python.js');
const ctx={importScripts(){},console,setTimeout,clearTimeout,postMessage:m=>ctx.result=m};
ctx.self=ctx;
vm.createContext(ctx);
vm.runInContext(read('vendor/skulpt/skulpt.min.js')+'\n;'+read('vendor/skulpt/skulpt-stdlib.js')+'\n;'+source.slice(source.indexOf('function workerMain'),source.indexOf('async function run('))+';workerMain()',ctx);
(async()=>{
 await ctx.onmessage({data:{preview:'practice',cases:[],code:'values = [3,1,3]\nprint(values)\nfor n in sorted(set(values)):\n    print(n)'}});
 assert.equal(ctx.result.output,'[3, 1, 3]\n1\n3\n');
 await ctx.onmessage({data:{preview:'practice',cases:[],code:'print(x)'}});
 assert.match(ctx.result.error,/NameError/);
 console.log('Practice runs standalone scripts with no quiz variables.');
 for(let i=0;i<23;i++)for(let j=0;j<5;j++){
  const [q,code,,cases]=practice.challenge(i,j);
  await ctx.onmessage({data:{code,cases:cases.map(c=>c[0])}});
  if(JSON.stringify(ctx.result.values)!==JSON.stringify(cases.map(c=>c[1]))){console.log(q,ctx.result);process.exitCode=1}
 }
 const course=vm.runInNewContext(read('js/curriculum.js')+';curriculum');
 for(const unit of course.topics)for(const [q,code,,cases] of unit.codes){
  await ctx.onmessage({data:{code,cases:cases.map(c=>c[0])}});
  assert.equal(JSON.stringify(ctx.result.values),JSON.stringify(cases.map(c=>c[1])),q+' '+JSON.stringify(ctx.result))
 }
 const all=[...course.topics.flatMap(u=>u.codes)];
 for(let i=0;i<23;i++)for(let j=0;j<5;j++)all.push(practice.challenge(i,j));
 for(const [q,solution,,checks,mode,expr] of all){
  const code=practice.source(expr||practice.sample(solution),mode||'snippet');
  await ctx.onmessage({data:{code,cases:checks.map(c=>c[0])}});
  assert.equal(JSON.stringify(ctx.result.values),JSON.stringify(checks.map(c=>c[1])),q+' '+JSON.stringify(ctx.result));
 }
 await ctx.onmessage({data:{code:practice.source('print(x)\nresult = x + 2','snippet'),cases:[2,3]}});
 assert.equal(ctx.result.output,'2\n3\n');
 assert.equal(JSON.stringify(ctx.result.values),'[4,5]');
 await ctx.onmessage({data:{code:practice.source('x / 0','snippet'),cases:[1]}});
 assert(ctx.result.error.includes('ZeroDivisionError'));
 for(const [code,expected] of [
  ['x=[3,1,3]\nprint(type(x))',"<class 'list'>\n"],
  ['x=[3,1,3]\nprint(len(set(x)))','2\n'],
  ['print(x)','[3, 1, 3]\n'],
  ['len(set(x))','2\n'],
  ['print("hello")\nprint(42)','hello\n42\n']
 ]){
  await ctx.onmessage({data:{code,cases:[[3,1,3]],preview:'expression'}});
  assert.equal(ctx.result.output,expected,code);
 }
 await ctx.onmessage({data:{code:'x=[3,1,3]\nprint(type[x])',cases:[[3,1,3]],preview:'expression'}});
 assert.match(ctx.result.error,/TypeError.*line 2/);
 await ctx.onmessage({data:{code:'a & b',cases:[[[1,2],[2,3]]],preview:'sets'}});
 assert.equal(ctx.result.output,'{2}\n');
 console.log('Standalone Python output, Sets inputs and error locations passed.');
 if(!process.exitCode)console.log('430 Python challenges passed with interpreter samples, console output and errors')
})()

