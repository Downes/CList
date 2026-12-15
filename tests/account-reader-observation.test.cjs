const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('tests/account-reader-baseline.browser.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const ctx=vm.createContext({});vm.runInContext(source.slice(0,source.indexOf('const frame=')),ctx);
test('account observation matches first request identity and reports totals without private source data',()=>{
 const marks={Requested:[{startTime:100,detail:{requestId:3,token:'secret'}}],CodeReady:[{startTime:140,detail:{requestId:4}},{startTime:250,detail:{requestId:3}}],Settled:[{startTime:160,detail:{requestId:4}},{startTime:400,detail:{requestId:3}}]};
 const perf={getEntriesByName:name=>marks[name.replace('clist:accountReader','')]||[],getEntriesByType:()=>[{name:'https://private.example/secret.js',initiatorType:'script',responseEnd:50,transferSize:20,decodedBodySize:40}]};
 const r=JSON.parse(JSON.stringify(ctx.accountReaderObservation(perf)));assert.equal(r.codeWaitMs,150);assert.equal(r.settledWaitMs,300);assert.equal(r.resourcesBefore.scripts,1);assert.ok(!JSON.stringify(r).includes('secret'));assert.ok(!JSON.stringify(r).includes('private'));
 marks.CodeReady=[];marks.Settled=[];assert.equal(ctx.accountReaderObservation(perf).codeWaitMs,null);assert.equal(ctx.accountReaderObservation(perf).settledWaitMs,null);
 marks.Requested=[];assert.equal(ctx.accountReaderObservation(perf),null);
});

test('multiple reader attempts keep first timing and expose latest classified result only',()=>{
 const marks={Requested:[{startTime:100,detail:{requestId:1}},{startTime:500,detail:{requestId:2}}],CodeReady:[{startTime:600,detail:{requestId:2}}],Settled:[{startTime:400,detail:{requestId:1,outcome:'obsolete'}},{startTime:900,detail:{requestId:2,outcome:'ready',error:'private'}}]};
 const perf={getEntriesByName:name=>marks[name.replace('clist:accountReader','')]||[],getEntriesByType:()=>[]};
 const values=ctx.accountReaderObservations(perf);assert.equal(values.length,2);assert.equal(values[0].codeWaitMs,null);assert.equal(values[0].outcome,'obsolete');assert.equal(values[1].codeWaitMs,100);assert.equal(values[1].outcome,'ready');assert.ok(!JSON.stringify(values).includes('private'));
 marks.Settled[1].detail.outcome='private';assert.equal(ctx.accountReaderObservations(perf)[1].outcome,'unclassified');
});
