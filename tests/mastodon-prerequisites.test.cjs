const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({});for(const path of ['js/core/feature-plan.js','tests/helpers/mastodon-prerequisites-fixture.js'])vm.runInContext(fs.readFileSync(path,'utf8'),ctx);
test('actual Mastodon core dependency closure covers translation and navigation without unrelated editors/services',()=>{
 const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);let count=0;
 ctx.mastodonPrerequisiteChecks(groups,(ok,label)=>{assert.ok(ok,label);count++;});assert.equal(count,6);
});
