const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
const ctx=vm.createContext({window:{},document:menuShellDocument(),URL,structuredClone,console:{error(){}}});
for(const path of ['js/core/feature-plan.js','js/core/feature-loader.js','js/core/app-startup.js','tests/helpers/read-menu-loading-fixture.js','tests/helpers/public-feed-reading-entry-fixture.js','js/reader/public-feeds.js','tests/helpers/public-feed-partial-fixture.js'])vm.runInContext(fs.readFileSync(path,'utf8'),ctx);
let count=0;for(const[name,run]of vm.runInContext('publicFeedPartialCases',ctx))test(name,{timeout:2000},()=>run((ok,label)=>{assert.ok(ok,label);count++;}));
test.after(()=>console.log('Partial public-feed shared checks:',count));
