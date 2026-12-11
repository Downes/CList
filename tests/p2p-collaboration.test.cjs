const {scriptPath}=require('./helpers/script-paths.cjs');
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const ctx = vm.createContext({ window: { CList: { state: {} } }, structuredClone, console: { error() {} } });
for (const name of ['dynamicp2p_collaboration_workflow', 'dynamicp2p_collaboration_view', 'dynamicp2p_collaboration', 'dynamicp2p']) vm.runInContext(fs.readFileSync(scriptPath(name + '.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync('tests/helpers/p2p-collaboration-fixture.js', 'utf8'), ctx);
for (const [name, run] of vm.runInContext('p2pCollaborationCases', ctx)) test(name, () => run((condition, message) => assert.ok(condition, message)));

test('actual Start document forwards its transcript/session ownership and false result',async()=>{
 await vm.runInContext(`(async()=>{
  const f=collaborationFixture(true);let guard;window.openCollabFromChat=async(html,title,current)=>{guard=current;return false;};
  if(await f.start()!==false||typeof guard!=='function'||!guard())throw Error('Missing caller ownership or false result');
  f.expire();if(guard())throw Error('Expired chat still owns creation');f.dispose();
 })()`,ctx);
});
