const vm=require('vm'),fs=require('fs'),assert=require('assert');
const read=file=>fs.readFileSync('web/'+file,'utf8');
const practice=vm.runInNewContext(read('js/practice.js')+';practice');
const source=read('js/python.js');
const ctx={importScripts(){},console,setTimeout,clearTimeout,postMessage:m=>ctx.result=m};
ctx.self=ctx;
vm.createContext(ctx);
vm.runInContext(read('vendor/skulpt/skulpt.min.js')+'\n;'+read('vendor/skulpt/skulpt-stdlib.js')+'\n;'+source.slice(source.indexOf('function workerMain'),source.indexOf('async function run('))+';workerMain()',ctx);
(async()=>{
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
 if(!process.exitCode)console.log('305 Python challenges passed')
})()

