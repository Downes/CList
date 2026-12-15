const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({document:{getElementById:()=>null}});
for(const name of ['feature-plan','feature-loader','app-startup'])vm.runInContext(fs.readFileSync('js/core/'+name+'.js','utf8'),context);
vm.runInContext(fs.readFileSync('tests/helpers/background-loading-fixture.js','utf8'),context);
for(const[name,run]of vm.runInContext('backgroundLoadingCases',context))test(name,{timeout:2000},()=>run((ok,label)=>assert.ok(ok,label)));

test('background scheduler prefers browser background tasks and uses bounded idle/fallback scheduling',async()=>{
 let options,callback,delay;
 const ctx=vm.createContext({document:{getElementById:()=>null},window:{scheduler:{postTask:async(fn,value)=>{options=value;fn();}}},setTimeout(fn,ms){callback=fn;delay=ms;}});
 vm.runInContext(fs.readFileSync('js/core/app-startup.js','utf8'),ctx);
 await ctx.yieldStartupBackground();assert.equal(options.priority,'background');
 delete ctx.window.scheduler;ctx.requestIdleCallback=(fn,value)=>{callback=fn;options=value;};
 let pending=ctx.yieldStartupBackground();assert.equal(options.timeout,200);callback();await pending;
 delete ctx.requestIdleCallback;pending=ctx.yieldStartupBackground();assert.equal(delay,16);callback();await pending;
});
