const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function fixture(){
 const calls=[],C={state:{}},target={server:'wss://collab.invalid',docId:'owner/document',token:'private-token',source:'original-session',format:'richtext',links:{read:'read',edit:'edit'}};
 let current=true;
 const caps={contractVersion:1,invitation:{supported:true}},model={id:target.docId,accessPolicy:'invitation-v1'};
 const ctx=vm.createContext({window:{CList:C,crypto:{}},JSON,Error,encodeURIComponent,
  wsUrlToRestBase:value=>value.replace('wss:','https:'),fetch(){throw Error('Unexpected real transport');},
  readCollabSharingCapabilities:async(server,deps)=>{deps.assertCurrent();calls.push('caps');return caps;},
  readCollabV1Document:async(value,deps)=>{deps.assertCurrent();calls.push('v1');return model;},
  readCollabLegacyDocument:async(value,deps)=>{deps.assertCurrent();calls.push('legacy-read');return{id:target.docId};},
  openCollabSharePanel:async(value,deps)=>{calls.push('legacy');return{value,deps};},
  openCollabInvitationPanel:async(value,deps)=>{calls.push('invitation');return{value,deps};},
  readCollabAccess(){},writeCollabAccess(){},copyToClipboard(){},prepareSharedInvitationProof:async()=>({secret:'proof'}),
  listCollabInvitations:async(...args)=>args,createCollabInvitation:async(...args)=>args,revokeCollabInvitation:async(...args)=>args,updateCollabV1Document:async(...args)=>args,
 });
 vm.runInContext(fs.readFileSync('js/editors/editor-sharing-panel.js','utf8'),ctx);
 return{ctx,calls,caps,model,target,open:()=>ctx.openCapturedEditorSharing(target,{current:()=>current,contextCurrent:()=>current}),expire:()=>{current=false;}};
}
test('owner Share dispatch discovers and captures invitation operations without writes',async()=>{
 const f=fixture(),result=await f.open();assert.deepEqual(f.calls,['caps','v1','invitation']);
 assert.equal(result.value.document,f.model);assert.equal(result.value.capabilities,f.caps);
 assert.equal(result.deps.invitationLink({id:'id /'}, {secret:'private'}),'https://collab.invalid/share/id%20%2F#key=private');
 const op={};const args=await result.deps.create(f.target,{role:'edit'},op,()=>{});assert.equal(args[0],f.target);assert.equal(args[2],op);
 assert.equal((await result.deps.policy(f.target,false,op,()=>{}))[1].hostedEditingEnabled,false);
 assert.ok(!JSON.stringify(f.ctx.window.CList.state).includes('private'));
});
test('only explicit legacy support/document confirmation permits old controls',async()=>{
 const f=fixture();f.caps.contractVersion=0;assert.ok(await f.open());assert.deepEqual(f.calls,['caps','legacy']);
 for(const status of[404,409]){
  const g=fixture();g.ctx.readCollabV1Document=async()=>{throw Object.assign(Error('missing'),{status});};await g.open();assert.deepEqual(g.calls,['caps','legacy-read','legacy']);
 }
 const g=fixture();g.target.document={accessPolicy:'invitation-v1'};g.caps.contractVersion=0;await assert.rejects(g.open(),/requires invitation/);assert.ok(!g.calls.includes('legacy'));
});
test('auth, network, schema and expired source errors never fall back',async()=>{
 for(const status of[401,403,410,500,undefined]){
  const f=fixture();f.ctx.readCollabV1Document=async()=>{throw Object.assign(Error('failure'),{status});};await assert.rejects(f.open());assert.ok(!f.calls.includes('legacy'));
 }
 const f=fixture();f.ctx.readCollabV1Document=async()=>{throw Object.assign(Error('missing'),{status:404});};f.ctx.readCollabLegacyDocument=async()=>({accessPolicy:'invitation-v1'});await assert.rejects(f.open(),/No legacy/);
 const g=fixture();g.ctx.readCollabSharingCapabilities=async()=>{g.expire();return g.caps;};await assert.rejects(g.open(),/changed/);assert.ok(!g.calls.includes('invitation'));
 const h=fixture();h.ctx.readCollabSharingCapabilities=async()=>{throw Error('Invalid capabilities');};await assert.rejects(h.open());assert.ok(!h.calls.includes('legacy'));
});
test('Etherpad bypasses capability and owner requests',async()=>{
 const f=fixture();f.target.accessSettings=false;await f.open();assert.deepEqual(f.calls,['legacy']);
});
test('shared entry captures current chat and original session before dispatch',async()=>{
 const owner={},account={},C={state:{authEpoch:1,editorSwitching:{id:1}}};let captured;
 C.editorSharingHandler=async(target,deps)=>{captured={target,deps};return true;};
 const ctx=vm.createContext({window:{CList:C},document:{getElementById:()=>null},queueMicrotask,JSON,URL,
  currentEditor:'slides',currentEditorAccount:account,editorHandlers:{slides:{label:'Slides'}},
  activeDiscussionName:'Original chat',_p2pSession:owner,readerSession:()=>({server:'https://store.invalid',token:'original-token'}),
  getRealtimeDocShareLink:()=> 'https://collab.invalid/doc/test',console:{error(){}}});
 vm.runInContext(fs.readFileSync('js/editors/editor-sharing.js','utf8'),ctx);
 await ctx.openEditorSharing({docId:'test',server:'wss://collab.invalid',current:()=>true,discussion:'stale chat'});
 assert.equal(captured.target.discussion,'Original chat');assert.equal(captured.target.chatOwner,owner);assert.equal(captured.target.token,'original-token');
 C.state.authEpoch++;assert.equal(captured.deps.contextCurrent(),false);
});

test('editing invitation forwarding bypasses all owner metadata and capability requests',async()=>{
 const f=fixture();f.target.accessSettings=false;f.target.forwardOnly=true;f.target.links={edit:'https://collab.invalid/share/id#key=proof'};
 const result=await f.open();assert.deepEqual(f.calls,['legacy']);assert.equal(result.value.forwardOnly,true);assert.equal(result.deps.accessSettings,false);
});

test('reading sharing entry preserves unrelated Write context and its reading surface label',async()=>{
 const writer={label:'Slides'},C={state:{authEpoch:1}},account={};let captured;
 C.editorSharingHandler=(target,deps)=>{captured={target,deps};return true};
 const ctx=vm.createContext({window:{CList:C},document:{getElementById:()=>null},queueMicrotask,JSON,URL,currentEditor:'slides',currentEditorAccount:account,editorHandlers:{slides:writer},readerSession:()=>({token:'account-token'}),console:{error(){}}});
 vm.runInContext(fs.readFileSync('js/editors/editor-sharing.js','utf8'),ctx);
 await ctx.openEditorSharing({docId:'shared',server:'wss://c.invalid',title:'Shared source',editorName:'reading link',links:{read:'https://c.invalid/share/read#key=proof'},accessSettings:false,invitationHolder:true,current:()=>true});
 assert.equal(captured.target.editorName,'reading link');assert.equal(captured.target.editorType,'slides');assert.equal(ctx.currentEditor,'slides');assert.equal(ctx.editorHandlers.slides,writer);assert.equal(captured.target.links.edit,undefined);assert.ok(captured.deps.contextCurrent());
});
