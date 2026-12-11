const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
test('calendar Event demand registration preserves guest discovery and stale ownership',async()=>{
 const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);const context=vm.createContext({document:menuShellDocument(),window:{},calendarDemandGroups:groups,console,fetch(){throw Error('Unexpected calendar transport');}});
 for(const p of ['js/core/feature-plan.js','js/core/feature-loader.js','tests/helpers/calendar-demand-fixture.js','js/editors/editor-feature-catalog.js'])vm.runInContext(fs.readFileSync(p,'utf8'),context);context.deliverCalendarDemandScript=async url=>vm.runInContext(fs.readFileSync(url.split('?')[0],'utf8'),context);
 let count=0;await vm.runInContext('runCalendarDemandChecks',context)((ok,label)=>{assert.ok(ok,label);count++;});assert.equal(count,23);
});
