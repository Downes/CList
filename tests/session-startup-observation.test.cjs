const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('tests/startup-baseline.browser.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
test('signed-in observation whitelists numeric stages without exposing session data or errors',()=>{
 const ctx=vm.createContext({round:value=>Math.round(value*10)/10});
 vm.runInContext(source.slice(source.indexOf('function safeSessionProgress('),source.indexOf('function finish(')),ctx);
 const value=ctx.safeSessionProgress({stage:'accounts',elapsedMs:200.123,timings:{key:0,foundation:10.18,accounts:200.123,features:-1,complete:Infinity,secret:'private-token'},username:'private-user',error:'private-error',accounts:['private-record']});
 assert.deepEqual(JSON.parse(JSON.stringify(value)),{stage:'accounts',elapsedMs:200.1,cumulativeTimingsMs:{key:0,foundation:10.2,accounts:200.1}});
 assert.ok(!JSON.stringify(value).includes('private'));
 assert.equal(ctx.safeSessionProgress({stage:'secret',elapsedMs:NaN}).stage,null);assert.equal(ctx.safeSessionProgress(null).elapsedMs,null);
});
test('startup probe computes account/background readiness separately from session-stage timings',()=>{
 const ids=new Map(['app','result','status','run','stop','copy','label'].map(id=>[id,{}]));
 const win={location:{pathname:'/',href:'https://localhost:51888/'},CList:{state:{appStartup:{phase:'ready'},sessionLifecycle:{phase:'ready',stage:'complete',elapsedMs:700,timings:{key:0,accounts:600,complete:700},error:'secret-error'}}},performance:{now:()=>2500,getEntriesByType:()=>[],getEntriesByName:name=>({ 'clist:basicReady':[{startTime:1700}], 'clist:accountControlsReady':[{startTime:1700}], 'clist:featuresReady':[{startTime:2300}] }[name]||[])}};
 const doc={querySelector:()=>null,getElementById:()=>null};ids.get('app').contentWindow=win;ids.get('app').contentDocument=doc;
 const ctx=vm.createContext({document:{getElementById:id=>ids.get(id)},window:{addEventListener(){}},URL,Date,console,location:{href:'https://localhost:51888/tests/startup-baseline.browser.html'},clearInterval(){}});
 vm.runInContext(source,ctx);vm.runInContext('report={basicReadyMarkMs:null,featuresReadyMarkMs:null};started=Date.now();',ctx);ctx.sample();
 const value=JSON.parse(vm.runInContext('JSON.stringify(report)',ctx));assert.equal(value.backgroundPreparationWaitMs,600);assert.equal(value.accountControlsReadyMarkMs,1700);assert.equal(value.sessionProgress.cumulativeTimingsMs.complete,700);assert.ok(!JSON.stringify(value).includes('secret-error'));
});
