// Shared modules only: no native schema, transport, reader or account setup loaded.
function annotationContextFixture() {
    const C=window.CList;
    C.state={editorSwitching:{id:0}};C.config={flaskSiteUrl:'https://store.invalid'};
    C.defaults={LOCALRSS:'https://rss.invalid'};C.accounts=[];C.serviceAccess=undefined;
    globalThis.parseAccountValue=record=>JSON.parse(record.value);
    globalThis.referenceDisplayName=reference=>reference.author_name||'Author';
    globalThis._getFederatedAnnotationAccounts=async()=>[];
    window.getPeerAnnotationStores=()=>[];
    _feedAuthorDidCache.clear();
    return C;
}
const annotationContextCases=[
    ['shared evaluation provides navigation and discovery without native registration',async check=>{
        const C=annotationContextFixture();
        check(!C.schemas?.Annotate&&!C.accountFlows?.Annotate&&!C.publishers?.Annotate,'No native account or publisher registration');
        check(typeof createStoreAnnotation==='undefined'&&typeof registerAnnotateAccount==='undefined','Native transport/setup not needed');
        check(typeof window.clistAnnotate==='function'&&typeof window.openAnnotationEditor==='function','Legacy quote/reference entry points retained');
        check(typeof _allAnnotationAccounts==='function'&&typeof findDidByHandle==='function','Cross-provider discovery retained');
    }],
    ['quote formatting preserves selected text, attribution and editor representation',async check=>{
        annotationContextFixture();const ref={author_name:'A <B>',summary:'Fallback',url:'https://source.invalid'};
        const html=_buildQuoteContent(ref,{contentTypes:['text/html']},'selected <text>');
        check(html.content.type==='text/html'&&html.content.value==='A &lt;B&gt; wrote: "selected &lt;text&gt;"','HTML attribution and selection escaped');
        check(html.feedTitle==='A <B>','Original attribution retained');
        const plain=_buildQuoteContent(ref,{contentTypes:['text/plain']},'selected <text>');
        check(plain.content.type==='text/plain'&&plain.content.value==='A <B> wrote: "selected <text>"','Plaintext remains literal');
        check(_buildQuoteContent(ref,{contentTypes:['text/html']},'').content.value.includes('Fallback'),'Summary fallback retained');
        check(_buildQuoteContent({author_name:'A'},{contentTypes:[]},'').content.value==='','Empty source remains empty');
    }],
    ['keyboard quote uses captured selection and rejects superseded or retired mounts',async check=>{
        const C=annotationContextFixture(),inserts=[];globalThis.currentEditor='texteditor';globalThis._annotateReturnEditor=null;
        globalThis.editorHandlers={'annotate-edit':{contentTypes:['text/html'],insertLink:async payload=>inserts.push(payload)}};
        globalThis.switchToEditor=async()=>{currentEditor='annotate-edit';C.state.editorSwitching.id++;return true;};
        const reference={url:'https://source.invalid',summary:'Fallback',extension:{keep:true}};
        check(await annotateNavigationReference(reference,'Captured',()=>true),'Captured navigation accepted');
        check(inserts.length===1&&inserts[0].content.value.includes('Captured')&&_annotateReturnEditor==='texteditor','Selection and return editor retained');
        check(inserts[0].reference!==reference&&inserts[0].reference.extension.keep,'Reference copy retains extensions');
        let finish;globalThis.switchToEditor=()=>{C.state.editorSwitching.id++;return new Promise(resolve=>{finish=resolve;});};
        const pending=annotateNavigationReference(reference,'Old',()=>true);C.state.editorSwitching.id++;finish(true);
        check(await pending===false&&inserts.length===1,'Superseded mount cannot insert');
        globalThis.switchToEditor=async()=>true;
        check(await annotateNavigationReference(reference,'Retired',()=>false)===false&&inserts.length===1,'Retired request cannot insert');
    }],
    ['configured and federated annotation stores deduplicate; peer announcements cannot authorize reading',async check=>{
        const C=annotationContextFixture();C.accounts=[{key:'native',value:JSON.stringify({type:'Annotate',instance:'https://native.invalid'})},
            {key:'hyp',value:JSON.stringify({type:'Hypothesis',instance:'https://hyp.invalid'})}];
        globalThis._getFederatedAnnotationAccounts=async()=>[{type:'Annotate',instance:'https://native.invalid'},
            {type:'Annotate',instance:'https://federated.invalid'},{type:'Hypothesis',instance:'https://hyp-federated.invalid'}];
        window.getPeerAnnotationStores=()=>['https://native.invalid','https://peer.invalid','https://peer.invalid'];
        let accounts=await _allAnnotationAccounts();
        check(accounts.length===3,'Configured/federated/peer duplicates omitted');
        check(accounts.some(a=>a.instance==='https://federated.invalid')&&!accounts.some(a=>a.instance==='https://peer.invalid'||a._peer),'Independent discovered sources retained');
        check(accounts.filter(a=>a.type==='Hypothesis').length===1,'Configured Hypothesis overrides discovery');
        C.serviceAccess={capture:type=>({current:()=>type!=='Hypothesis'})};accounts=await _allAnnotationAccounts();
        check(accounts.length===2&&!accounts.some(a=>a.type==='Hypothesis'),'Existing Hypothesis policy remains effective');
    }],
    ['shared identity helpers preserve links and source labels',async check=>{
        annotationContextFixture();const link=_didToProfileUrl('did:web:people.invalid:users:alice');
        check(link.startsWith('https://people.invalid/users/alice/did.html?mykvstore='),'Profile keeps visitor store context');
        check(!link.includes('token')&&_didToProfileUrl('not-a-did')===null,'No credential added and invalid DID ignored');
        check(_serviceLabel('acct:alice@hypothes.is')==='hypothes.is'&&_serviceLabel('did:web:annotations.mooc.ca:users:alice')==='mooc.ca','Source labels retained');
    }],
];
