const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('production scoped Read/Find closures omit editor implementation until an editor action',()=>{
 const context=vm.createContext({});for(const path of ['js/core/feature-plan.js','tests/helpers/read-find-prerequisites-fixture.js'])vm.runInContext(fs.readFileSync(path,'utf8'),context);
 const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);let count=0;
 context.readFindPrerequisiteChecks(groups,(ok,label)=>{assert.ok(ok,label);count++;});assert.equal(count,17);
});
