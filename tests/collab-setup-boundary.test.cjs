const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
const ctx=vm.createContext({CList:{},URL,collabSetupBoundaryGroups:groups});ctx.window=ctx;
for(const path of ['js/core/feature-plan.js','js/core/feature-loader.js','tests/helpers/collab-setup-boundary-fixture.js'])vm.runInContext(fs.readFileSync(path,'utf8'),ctx,{filename:path});
ctx.deliverCollabSetupScript=async url=>vm.runInContext(fs.readFileSync(url.split('?')[0],'utf8'),ctx,{filename:url});
let checks=0;for(const [name,run] of vm.runInContext('collabSetupBoundaryCases',ctx))test(name,()=>run((condition,message)=>{assert.ok(condition,message);checks++;}));
test.after(()=>console.log('Collab setup boundary shared assertions:',checks));
