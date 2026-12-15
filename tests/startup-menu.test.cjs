const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('js/core/interface.js','utf8'),start=source.indexOf('(function bindStartupMenuActions()');
const binding=source.slice(start,source.indexOf('})();',start)+5);
function fixture(){
 const calls=[],messages=[],buttons=new Map(['openLeftButton','openFindButton','accountButton','editor-indicator','load-button','save-button','loginButton','snapLeftBtn'].map(id=>[id,{id,isConnected:true,textContent:id==='accountButton'?'Accounts':'Find'}]));
 let listener,queued,token='private-token',phase='loading-background';
 const startup={phase:()=>phase,cancelPendingAction:()=>calls.push('cancel'),runAction:async(action,current,options)=>{queued={action,current,options};}};
 const C={startup,config:{flaskSiteUrl:'https://fixture.invalid'},keys:{ACCESS_TOKEN:'token'},state:{username:'alice',authEpoch:0}};
 const root={addEventListener(name,callback,capture){assert.equal(name,'click');assert.equal(capture,true);listener=callback;}};
 const ctx=vm.createContext({window:{CList:C},document:{getElementById:id=>id==='main-container'?root:buttons.get(id)},console:{error(){}},
  getSiteSpecificCookie:()=>token,showStatusMessage:text=>messages.push(text),showErrorModal:text=>messages.push(text),isRegistered:()=>true,playFind:()=>calls.push('find')});
 vm.runInContext(binding,ctx);
 const click=button=>{const event={target:{closest:()=>button},preventDefault(){calls.push('prevent');},stopImmediatePropagation(){calls.push('stop');}};listener(event);};
 return{ctx,C,calls,messages,buttons,click,queued:()=>queued,token:value=>{token=value;},phase:value=>{phase=value;}};
}
test('menu click gives immediate feedback, queues navigation and privately guards the original token',()=>{
 const f=fixture();f.click(f.buttons.get('openFindButton'));
 assert.deepEqual(f.calls,['prevent','stop']);assert.deepEqual(f.messages,['Preparing Find…']);
 assert.equal(f.queued().current(),true);f.token('replacement');assert.equal(f.queued().current(),false);
 assert.ok(!f.messages.join('').includes('private-token'));
});
test('ready Accounts and fully ready navigation keep native behavior and cancel older queued intent',()=>{
 const f=fixture();f.C.state.sessionLifecycle={phase:'ready'};f.ctx.kvstoreAccountsPanel=()=>{};
 f.click(f.buttons.get('accountButton'));assert.deepEqual(f.calls,['cancel']);assert.equal(f.queued(),undefined);
 f.phase('ready');f.click(f.buttons.get('openFindButton'));assert.deepEqual(f.calls,['cancel','cancel']);
});
test('only captured menu buttons can queue actions; detached controls expire their guard',()=>{
 const f=fixture();f.click({id:'openFindButton'});assert.equal(f.queued(),undefined);
 f.click(f.buttons.get('openFindButton'));f.buttons.get('openFindButton').isConnected=false;
 assert.equal(f.queued().current(),false);
});
test('session capture failure is visible and cannot queue a navigation action',()=>{
 const f=fixture();f.ctx.getSiteSpecificCookie=()=>{throw Error('Storage unavailable');};f.click(f.buttons.get('openFindButton'));
 assert.deepEqual(f.messages,['Storage unavailable']);assert.equal(f.queued(),undefined);
});
test('native Login and pane snap cancel queued intent without delaying their own handlers',()=>{
 const f=fixture();f.click(f.buttons.get('loginButton'));f.click(f.buttons.get('snapLeftBtn'));
 assert.deepEqual(f.calls,['cancel','cancel']);assert.equal(f.queued(),undefined);
});

test('guest Read selects explicit menu prerequisites; signed-in Read keeps runtime guard',()=>{
 const f=fixture();f.ctx.isRegistered=()=>false;f.click(f.buttons.get('openLeftButton'));
 assert.equal(JSON.stringify(f.queued().options),JSON.stringify({groups:['public-feed-presentation']}));
 f.ctx.isRegistered=()=>true;f.click(f.buttons.get('openLeftButton'));assert.equal(f.queued().options,undefined);
});

test('guest Find selects only the audited framework; signed-in Find keeps the full barrier',()=>{
 const f=fixture();f.ctx.isRegistered=()=>false;f.click(f.buttons.get('openFindButton'));
 assert.equal(JSON.stringify(f.queued().options),JSON.stringify({groups:['find-framework']}));
 f.ctx.isRegistered=()=>true;f.click(f.buttons.get('openFindButton'));assert.equal(f.queued().options,undefined);
});

test('guest Editor selects its framework; signed-in Editor keeps the full barrier',()=>{
 const f=fixture();f.ctx.isRegistered=()=>false;f.click(f.buttons.get('editor-indicator'));
 assert.equal(JSON.stringify(f.queued().options),JSON.stringify({groups:['editor-framework']}));
 f.ctx.isRegistered=()=>true;f.click(f.buttons.get('editor-indicator'));assert.equal(f.queued().options,undefined);
});

test('guest Load menu selects files and OAuth without collections; signed-in retains full readiness',()=>{
 const f=fixture();f.ctx.isRegistered=()=>false;f.click(f.buttons.get('load-button'));
 assert.equal(JSON.stringify(f.queued().options),JSON.stringify({groups:['local-pages-files']}));
 f.ctx.isRegistered=()=>true;f.click(f.buttons.get('load-button'));assert.equal(f.queued().options,undefined);
});

test('guest Save selects file/save groups; signed-in keeps full runtime',()=>{
 const f=fixture();f.ctx.isRegistered=()=>false;f.click(f.buttons.get('save-button'));
 assert.equal(JSON.stringify(f.queued().options),JSON.stringify({groups:['local-pages-files','publishing-save']}));
 f.ctx.isRegistered=()=>true;f.click(f.buttons.get('save-button'));assert.equal(f.queued().options,undefined);
});

test('restored signed-in Read uses menu scope; restoration in progress retains full readiness',()=>{
 const f=fixture();f.C.state.sessionLifecycle={phase:'ready'};f.click(f.buttons.get('openLeftButton'));
 assert.equal(JSON.stringify(f.queued().options),JSON.stringify({groups:['reader-menus']}));
 f.C.state.sessionLifecycle.phase='restoring';f.click(f.buttons.get('openLeftButton'));
 assert.equal(f.queued().options,undefined);
});
