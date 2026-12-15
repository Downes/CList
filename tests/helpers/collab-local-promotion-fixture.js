function localPromotionFixture(Y,realEditorModules=null) {
    let source='original',installed=null;
    const outer=document.createElement('div');document.body.appendChild(outer);
    const add=id=>{const node=document.createElement('div');node.id=id;outer.appendChild(node);return node;};
    const element=add('tiptap-editor'),status=add('collab-status');add('collab-who');
    const trace=[],providers=[],editors=[],states=[],references=[{url:'https://source.invalid',title:'Original source',replyToken:{type:'Mastodon',statusId:'42'},extension:{keep:true}}],behavior={};
    const remote=new Y.Doc();
    class Provider {
        constructor(options){
            if(behavior.providerError)throw Error('provider setup failed');
            this.options=options;this.closed=false;const handlers=new Map(),state={};
            this.awareness={doc:options.document,clientID:options.document.clientID,states:new Map(),
                getLocalState:()=>state,getStates:()=>this.awareness.states,
                setLocalStateField:(field,value)=>{state[field]=value;this.awareness.states.set(options.document.clientID,state);for(const fn of handlers.get('update')||[])fn({added:[],updated:[options.document.clientID],removed:[]},'local');},
                on:(name,fn)=>{if(!handlers.has(name))handlers.set(name,new Set());handlers.get(name).add(fn);},off:(name,fn)=>handlers.get(name)?.delete(fn)};
            this.fromLocal=(update,origin)=>{if(origin!==this)Y.applyUpdate(remote,update,this);};
            this.fromRemote=(update,origin)=>{if(origin!==this)Y.applyUpdate(options.document,update,this);};
            options.document.on('update',this.fromLocal);remote.on('update',this.fromRemote);
            Y.applyUpdate(remote,Y.encodeStateAsUpdate(options.document),this);
            Y.applyUpdate(options.document,Y.encodeStateAsUpdate(remote),this);
            providers.push(this);options.onStatus({status:'connected'});if(behavior.authOnCreate)options.onAuthenticationFailed();
        }
        destroy(){this.closed=true;this.options.document.off('update',this.fromLocal);remote.off('update',this.fromRemote);trace.push('provider destroyed');}
    }
    const extension={configure:options=>options};
    class Editor {
        constructor(options){if(behavior.editorError)throw Error('editor setup failed');this.options=options;this.doc=options.extensions.find(item=>item.document)?.document;this.commands={setContent:html=>{const text=this.doc.getText('body');text.delete(0,text.length);text.insert(0,html);}};this.isDestroyed=false;editors.push(this);}
        getHTML(){return this.doc.getText('body').toString();}
        setOptions(options){this.options={...this.options,...options};}
        destroy(){this.isDestroyed=true;trace.push('editor destroyed');}
    }
    const modules=realEditorModules?{...realEditorModules,Y,HocuspocusProvider:Provider}:{Y,HocuspocusProvider:Provider,Editor,StarterKit:extension,Collaboration:extension,CollaborationCursor:extension,Link:extension};
    const lifecycle=createCollabConnectionLifecycle({source:()=>source,targetCurrent:target=>target.element.isConnected&&document.getElementById('tiptap-editor')===target.element,
        visible:()=>true,view:target=>createCollabConnectionView(target),
        stage:target=>realEditorModules?createCollabConnectionView(target).stageEditor():{element:document.createElement('div'),commit:()=>trace.push('committed'),discard:()=>trace.push('discarded')},
        mirrorLocalReferences:map=>{for(const ref of references)mirrorCollabReference(map,ref);},
        clearReferences:()=>{references.length=0;trace.push('references cleared');},pushReference:ref=>{if(!references.some(item=>item.url===ref.url))references.push(ref);},
        install:value=>{installed=value;},ready:()=>{if(behavior.toolbarError)throw Error('toolbar setup failed');},
        schedule:()=>1,clear(){},state:value=>states.push(value)});
    const target=extra=>({element,statusElement:status,storeUrl:'https://kv.invalid',token:'private-owner-token',username:'Writer',color:'#123456',wsUrl:'wss://collab.invalid',docId:'owner/fresh',mode:'edit',authentication:'account',modules,
        document:{id:'owner/fresh',format:'richtext',accessPolicy:'invitation-v1'},assertCurrent(){if(source!=='original')throw Error('expired');},...extra});
    const original=lifecycle.start(target({local:true,docId:undefined,wsUrl:null,document:null}));
    original.editor.commands.setContent('<p>Local draft</p>');
    const f={outer,element,status,original,lifecycle,remote,trace,providers,editors,references,states,behavior,target,
        current:()=>installed,promote:()=>lifecycle.promote(target(),original),expire:()=>{source='changed';},
        dispose(){lifecycle.dispose();remote.destroy();outer.remove();}};
    return f;
}
const localPromotionCases=[
 ['promotion retains the live Y.Doc, body and reference identity',async(Y,check)=>{
  const f=localPromotionFixture(Y),doc=f.original.ydoc,ref=f.references[0],promoted=f.promote();
  check(promoted.ydoc===doc&&promoted.editor.getHTML()==='<p>Local draft</p>','same CRDT body retained');
  check(f.references[0]===ref&&!f.trace.includes('references cleared'),'reference list and objects retained');
  const copied=JSON.parse(f.remote.getMap('clist_refs').get(ref.url));check(copied.replyToken.statusId==='42'&&copied.extension.keep,'full reference metadata reached independent peer');
  check(f.remote.getText('body').toString()==='<p>Local draft</p>','independent peer received initial body');
  check(f.original.closed&&f.providers[0].options.document===doc&&promoted.editor.options.element===f.element,'owned handoff keeps correct editor element and provider document');
  check(f.states.at(-1).remote&&!JSON.stringify(f.states).includes('private-owner-token'),'presentation state has no credentials or body');f.dispose();
 }],
 ['late local edits and subsequent remote updates preserve collaborative state',async(Y,check)=>{
  const f=localPromotionFixture(Y);await Promise.resolve();f.original.ydoc.getText('body').insert(f.original.ydoc.getText('body').length,' while preparing');
  const promoted=f.promote();check(promoted.editor.getHTML().includes('while preparing'),'latest local edit included');
  f.remote.getText('body').insert(f.remote.getText('body').length,' remote edit');check(promoted.editor.getHTML().endsWith('remote edit'),'independent peer edit reaches promoted editor');
  promoted.ydoc.getText('body').insert(promoted.ydoc.getText('body').length,' local edit');check(f.remote.getText('body').toString().endsWith('local edit'),'post-promotion edit reaches peer');f.dispose();
 }],
 ['provider or staged editor failure retains original editable draft',async(Y,check)=>{
  for(const failure of ['providerError','editorError','authOnCreate']){const f=localPromotionFixture(Y),doc=f.original.ydoc,editor=f.original.editor;f.behavior[failure]=true;let failed=false;try{f.promote();}catch{failed=true;}
   check(failed&&f.lifecycle.localResource()===f.original&&f.current().editor===editor&&!editor.isDestroyed,'original resource kept after '+failure);
   check(doc.getText('body').toString()==='<p>Local draft</p>','body survives '+failure);
   if(f.providers.length)check(f.providers[0].closed,'candidate provider released after editor failure');
   delete f.behavior[failure];const promoted=f.promote();check(promoted.ydoc===doc&&f.remote.getText('body').toString()==='<p>Local draft</p>','explicit setup retry keeps identity and does not duplicate body');f.dispose();
  }
 }],
 ['retired candidate callbacks cannot repaint the retained local draft',async(Y,check)=>{
  const f=localPromotionFixture(Y);f.behavior.editorError=true;try{f.promote();}catch{}const provider=f.providers[0];f.status.textContent='local preserved';provider.options.onStatus({status:'stale'});
  check(f.status.textContent==='local preserved'&&f.current()===f.original,'failed candidate status is expired');f.dispose();
 }],
 ['invalid promotion target cannot replace local content',async(Y,check)=>{
  for(const extra of [{authentication:'invitation'},{mode:'read'},{document:null},{element:{isConnected:true}}]){const f=localPromotionFixture(Y);let failed=false;try{f.lifecycle.promote(f.target(extra),f.original);}catch{failed=true;}check(failed&&f.lifecycle.localResource()===f.original&&!f.providers.length,'invalid target rejected before connection');f.dispose();}
 }],
 ['post-commit chrome failure does not destroy accepted shared content',async(Y,check)=>{
  const f=localPromotionFixture(Y),doc=f.original.ydoc;f.behavior.toolbarError=true;try{f.promote();}catch{}
  check(f.current().ydoc===doc&&f.current().editor.getHTML()==='<p>Local draft</p>'&&!f.current().editor.isDestroyed,'accepted body remains editable despite chrome failure');f.dispose();
 }]
];

localPromotionCases.push(['later authentication failure does not discard the shared editor body',async(Y,check)=>{
 const f=localPromotionFixture(Y),promoted=f.promote();f.providers[0].options.onAuthenticationFailed();
 check(f.current()===promoted&&promoted.editor.getHTML()==='<p>Local draft</p>'&&!promoted.editor.isDestroyed,'authentication feedback does not destroy the retained document');f.dispose();
}]);
