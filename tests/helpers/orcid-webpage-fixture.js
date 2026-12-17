// Actual page serializer/workflow; remote writes and tracking storage simulated.
async function runOrcidWebPageChecks(check){
    const uri='https://orcid.org/0000-0002-1825-0097',did='did:key:primary';
    const source='<p>By Existing Author</p><meta name="author" content="Existing Author"><script type="application/ld+json">{"creator":{"@id":"did:key:earlier"}}</script>';
    const writes=[],records=[],touches=[];let current=true;
    const request={title:'Example',content:source,mimeType:'text/html',page:null,authorDid:did,service:'CListBin'};
    const account={type:'CListBin',instance:'https://bin.invalid',permissions:'b',id:'PRIVATE-DESTINATION-TOKEN'};
    const deps={account,createId:()=> 'urn:uuid:fixture',now:()=> 'fixture-time',embedIdentity:_embedWebPageIdentity,
        assertSession(){if(!current)throw Error('expired');},adapter:{publish:async(content,type)=>{writes.push({content,type});return{url:'https://bin.invalid/result',serviceId:'fixture-id'};},update:async(id,content,type)=>{writes.push({id,content,type});return{url:'https://bin.invalid/result'};}},
        saveRecord:async record=>{records.push(record);return 'page:fixture';},touchRecord:async(key,id,extra)=>{touches.push(extra);return{pageKey:key,id,forked:false};},recordLocalPublication:async()=>{throw Error('unexpected native write');}};
    await runWebPagePublication(request,'new',deps);
    check(!writes[0].content.includes('data-clist-creator'),'no ORCID without opt-in');
    check(records[0].authorDid===did&&!records[0].creatorOrcid,'DID retained with no new identity');
    const opted={...request,creatorOrcid:uri,creatorDid:did};
    await runWebPagePublication(opted,'new',deps);
    const output=writes[1].content,extract=value=>JSON.parse(value.match(/<script type="application\/ld\+json" data-clist-creator>([\s\S]*?)<\/script>/)[1]);
    const metadata=extract(output);
    check(output.includes(source),'existing credits and structured data preserved literally');
    check(metadata.creator['@id']===did,'DID remains primary creator identifier');
    check(metadata.creator.sameAs===uri,'ORCID added alongside DID');
    check(metadata.identifier==='urn:uuid:fixture','existing page identity retained');
    check(records[1].authorDid===did&&records[1].creatorDid===did&&records[1].creatorOrcid===uri,'tracking metadata retains both identities');
    check(source===request.content,'original editor capture unchanged');
    check(!output.includes('PRIVATE-DESTINATION-TOKEN'),'no destination credentials in published metadata');
    const malicious='did:key:example</script><script>unwanted()</script>';
    const literal=_embedWebPageIdentity('<p>Body</p>','text/html','title','urn:uuid:escape',{authorDid:malicious,creatorOrcid:uri});
    check(extract(literal).creator['@id']===malicious&&!literal.includes('<script>unwanted()'),'structured metadata cannot terminate its script block');
    const page={kind:'page',id:'urn:uuid:old',pageKey:'page:old',service:'CListBin',serviceId:'old',accountInstance:account.instance,url:'https://bin.invalid/old',creatorDid:did,creatorOrcid:uri};
    await runWebPagePublication({...opted,page,authorDid:'did:key:different-publisher'},'overwrite',deps);
    check(extract(writes[2].content).creator['@id']===did,'original creator DID is not replaced by publisher DID');
    check(touches[0].creatorDid===did&&touches[0].creatorOrcid===uri,'republish keeps original attribution pair');
    const before=writes.length;let nonHtml=false;try{await runWebPagePublication({...opted,mimeType:'text/plain'},'new',deps);}catch{nonHtml=true;}
    check(nonHtml&&writes.length===before,'unsupported format fails before writing');
    const result=await runWebPagePublication(opted,'new',{...deps,saveRecord:async()=>{throw Error('fixture tracking error');}});
    check(result.status==='published'&&result.metadataError==='fixture tracking error'&&writes.length===before+1,'accepted publication retained without automatic retry');
    current=false;let stale=false;try{await runWebPagePublication(opted,'new',deps);}catch{stale=true;}
    check(stale&&writes.length===before+1,'expired session cannot publish');
}
