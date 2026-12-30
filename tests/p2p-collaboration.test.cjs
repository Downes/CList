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


test('Start shared document hides empty validation message and reveals it on invalid submission',async()=>{
 const element=tag=>({tag,children:[],append(...items){this.children.push(...items);},appendChild(item){this.children.push(item);},
  setAttribute(){},focus(){},textContent:'',value:''});
 const modal={addEventListener(){},removeEventListener(){}};
 const doc={createElement:element,getElementById:()=>modal};
 let body,buttons,closed=false;
 ctx.buildDialogModal=(_title,content,actions)=>{body=content;buttons=actions;return {close(){closed=true;}};};
 const result=ctx.chooseChatDocument('Discussion',()=>true,doc);
 const [label,,,error]=body.children,title=label.children[0];
 assert.equal(error.hidden,true);assert.equal(error.textContent,'');
 title.value='  ';buttons[0].onClick();
 assert.equal(error.hidden,false);assert.equal(error.textContent,'Enter a document title.');assert.equal(closed,false);
 title.value='Valid document';buttons[0].onClick();
 assert.equal((await result).title,'Valid document');assert.equal(closed,true);
});
