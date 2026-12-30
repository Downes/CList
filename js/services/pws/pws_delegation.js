// C03.3/C03.6: exact synthetic or encrypted document read grants, independent of chat or groups.
// Only the configured hosted pilot, exact fresh private resources and GET.
const PWS_PILOT_TTL=5*60*1000;
const PWS_DOCUMENT_TTLS=[PWS_PILOT_TTL,60*60*1000,24*60*60*1000];
function pwsValidateGrantDuration(ttl,encrypted){
    if(!(encrypted?PWS_DOCUMENT_TTLS.includes(ttl):ttl===PWS_PILOT_TTL))throw Error('Invalid grant lifetime.');
    return ttl;
}
const PWS_GRANT_CONTEXT=['https://w3id.org/zcap/v1','https://w3id.org/security/data-integrity/v2'];
const PWS_GRANT_DID=/^did:key:z6Mk[1-9A-HJ-NP-Za-km-z]{44}$/;
const PWS_GRANT_UUID='[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}';
const PWS_GRANT_ALPHABET='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
function pwsGrantTarget(url,encrypted=false){
    const pattern=new RegExp('^/space/([a-zA-Z0-9][a-zA-Z0-9_-]{0,127})/clist-shared/'+(encrypted?'encrypted-':'private-test-')+PWS_GRANT_UUID+(encrypted?'\\.json':'\\.html')+'$');
    const match=typeof url==='string'&&PWS_HOSTED_ORIGIN.startsWith('https://')&&url.startsWith(PWS_HOSTED_ORIGIN+'/')&&pattern.exec(url.slice(PWS_HOSTED_ORIGIN.length));
    if(!match||PWS_HOSTED_ORIGIN+match[0]!==url)throw Error('Invalid hosted private resource target.');
    return PWS_HOSTED_ORIGIN+'/space/'+match[1]+'/';
}
function pwsGrantCanonical(value){
    if(typeof value==='string')return JSON.stringify(value);
    if(Array.isArray(value))return '['+value.map(pwsGrantCanonical).join(',')+']';
    if(value&&typeof value==='object')return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+pwsGrantCanonical(value[k])).join(',')+'}';
    throw Error('Invalid proof value.');
}
function pwsGrantBase58(bytes){
    let n=0n;for(const b of bytes)n=n*256n+BigInt(b);
    let result='';while(n){result=PWS_GRANT_ALPHABET[Number(n%58n)]+result;n/=58n;}
    for(const b of bytes){if(b!==0)break;result='1'+result;}
    return result;
}
function pwsGrantDecode(value){
    let n=0n;for(const c of value)n=n*58n+BigInt(PWS_GRANT_ALPHABET.indexOf(c));
    const result=[];while(n){result.unshift(Number(n%256n));n/=256n;}
    for(const c of value){if(c!=='1')break;result.unshift(0);}
    return Uint8Array.from(result);
}
async function pwsGrantHash(document,proof){
    const hash=async value=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(pwsGrantCanonical(value))));
    return Uint8Array.of(...await hash(proof),...await hash(document));
}
const pwsGrantTimestamp=time=>new Date(time).toISOString().replace(/\.\d{3}Z$/,'Z');
async function pwsBuildTestGrant(signer,recipient,url,now=Date.now(),encrypted=false,ttl=PWS_PILOT_TTL){
    pwsValidateGrantDuration(ttl,encrypted);
    const space=pwsGrantTarget(url,encrypted);
    if(typeof recipient!=='string'||!PWS_GRANT_DID.test(recipient)||recipient===signer.did)throw Error('Choose a different PWS recipient identity.');
    const root='urn:zcap:root:'+encodeURIComponent(space);
    const document={'@context':PWS_GRANT_CONTEXT.slice(),id:'urn:uuid:'+crypto.randomUUID(),parentCapability:root,controller:recipient,
        invocationTarget:url,allowedAction:['GET'],expires:pwsGrantTimestamp(now+ttl)};
    const proof={type:'DataIntegrityProof',cryptosuite:'eddsa-jcs-2022',created:pwsGrantTimestamp(now),verificationMethod:signer.keyId,
        proofPurpose:'capabilityDelegation',capabilityChain:[root],'@context':PWS_GRANT_CONTEXT.slice()};
    const sig=await signer.signProofBytes(await pwsGrantHash(document,proof));
    return {...document,proof:{...proof,proofValue:'z'+pwsGrantBase58(Uint8Array.from(atob(sig),c=>c.charCodeAt(0)))}};
}
async function pwsValidateTestGrant(grant,recipient,encrypted=false){
    const keys=(obj,expected)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).sort().join('|')===expected.sort().join('|');
    const equalArray=(a,b)=>Array.isArray(a)&&a.length===b.length&&a.every((v,i)=>v===b[i]);
    if(!keys(grant,['@context','id','parentCapability','controller','invocationTarget','allowedAction','expires','proof']))throw Error('Malformed PWS grant.');
    const space=pwsGrantTarget(grant.invocationTarget,encrypted),root='urn:zcap:root:'+encodeURIComponent(space);
    const proof=grant.proof;
    if(!keys(proof,['@context','type','cryptosuite','created','verificationMethod','proofPurpose','capabilityChain','proofValue'])||
        typeof recipient!=='string'||!PWS_GRANT_DID.test(recipient)||grant.controller!==recipient||grant.parentCapability!==root||
        typeof grant.id!=='string'||!new RegExp('^urn:uuid:'+PWS_GRANT_UUID+'$').test(grant.id)||!equalArray(grant.allowedAction,['GET'])||
        !equalArray(grant['@context'],PWS_GRANT_CONTEXT)||!equalArray(proof['@context'],PWS_GRANT_CONTEXT)||
        proof.type!=='DataIntegrityProof'||proof.cryptosuite!=='eddsa-jcs-2022'||proof.proofPurpose!=='capabilityDelegation'||
        !equalArray(proof.capabilityChain,[root])||typeof proof.verificationMethod!=='string'||typeof proof.proofValue!=='string'||
        !/^z[1-9A-HJ-NP-Za-km-z]{85,89}$/.test(proof.proofValue))throw Error('Invalid PWS grant scope.');
    const owner=proof.verificationMethod.split('#')[0];
    if(!PWS_GRANT_DID.test(owner)||owner===recipient||proof.verificationMethod!==owner+'#'+owner.slice(8))throw Error('Invalid grant owner.');
    if(typeof proof.created!=='string'||typeof grant.expires!=='string')throw Error('Invalid grant lifetime.');
    const created=Date.parse(proof.created),expires=Date.parse(grant.expires);
    if(!Number.isFinite(created)||!Number.isFinite(expires)||pwsGrantTimestamp(created)!==proof.created||pwsGrantTimestamp(expires)!==grant.expires||
        !(encrypted?PWS_DOCUMENT_TTLS.includes(expires-created):expires-created===PWS_PILOT_TTL)||created>Date.now()+300000)throw Error('Invalid grant lifetime.');
    const {proof:discard,...document}=grant,{proofValue,...options}=proof;
    const sig=pwsGrantDecode(proofValue.slice(1));
    if(sig.length!==64||!await verifyPwsIdentityProof(owner,await pwsGrantHash(document,options),btoa(String.fromCharCode(...sig))))
        throw Error('Invalid delegation signature.');
    return {space,owner,url:grant.invocationTarget};
}
async function pwsIssueTestGrant(account,recipient,deps){
    if(typeof recipient!=='string'||!PWS_GRANT_DID.test(recipient)||recipient===account.pwsOwnerDid||pwsSpaceLocator(account.instance).origin!==PWS_HOSTED_ORIGIN)
        throw Error('Choose a hosted Space owned by a different PWS identity.');
    const signer=await pwsRequireOwner(deps,account.pwsOwnerDid);
    const shared=await pwsRunPrivateStoragePilot(account,deps),neighbor=await pwsRunPrivateStoragePilot(account,deps);
    const capability=await pwsBuildTestGrant(signer,recipient,shared.url);
    deps.assert();
    const receipt={capability,neighbor:neighbor.url};
    await pwsStoreTestGrant(account,receipt,deps);
    deps.assert();return receipt;
}
async function pwsGrantRequest(signer,method,target,capability,deps,options={}){
    const compressed=new Uint8Array(await new Response(new Blob([JSON.stringify(capability)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
    const encoded=btoa(String.fromCharCode(...compressed)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    const init=await pwsSignNativeRequest(signer,method,target,{...options,capabilityInvocation:'zcap capability="'+encoded+'",action="'+method+'"'});
    init.referrerPolicy='no-referrer';deps.assert();
    const response=await deps.fetch(target,init);deps.assert();return response;
}
async function pwsCheckTestGrant(receipt,recipient,deps){
    const {capability,neighbor}=receipt;
    const scope=await pwsValidateTestGrant(capability,recipient);
    if(pwsGrantTarget(neighbor)!==scope.space||neighbor===scope.url)throw Error('Invalid synthetic neighbor.');
    const signer=await pwsRequireOwner(deps,recipient);
    const root=await pwsSignNativeRequest(signer,'GET',scope.url);
    root.referrerPolicy='no-referrer';deps.assert();
    pwsPrivateStatus(await deps.fetch(scope.url,root),[404],'Recipient root access not denied',scope.url);deps.assert();
    const read=await pwsGrantRequest(signer,'GET',scope.url,capability,deps);
    if(read.status===404)return {allowed:false,status:404};
    pwsPrivateStatus(read,[200],'Delegated read failed',scope.url);
    if(read.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!==PWS_PRIVATE_TEST_MIME||await read.text()!==PWS_PRIVATE_TEST_BODY)
        throw Error('Delegated content did not match the synthetic test.');
    deps.assert();
    pwsPrivateStatus(await pwsGrantRequest(signer,'GET',neighbor,capability,deps),[404],'Neighbor access not denied',neighbor);
    pwsPrivateStatus(await pwsGrantRequest(signer,'GET',scope.space+PWS_SHARED_COLLECTION+'/',capability,deps),[404],'Collection access not denied',scope.space);
    // Conditional PUT tests method enforcement without overwriting the known resource.
    pwsPrivateStatus(await pwsGrantRequest(signer,'PUT',scope.url,capability,deps,{body:PWS_PRIVATE_TEST_BODY,contentType:PWS_PRIVATE_TEST_MIME,precondition:['If-None-Match','*']}),[404],'Write access not denied',scope.url);
    return {allowed:true,status:200};
}
// A reader open is a single delegated GET, not the diagnostic suite.
// Fail closed before displaying anything. This stage deliberately accepts
// only the exact synthetic document; do not parse any remote HTML.
async function pwsOpenTestGrant(receipt,recipient,deps){
    deps.assert();
    const capability=receipt.capability,scope=await pwsValidateTestGrant(capability,recipient);
    deps.assert();
    // Unlike the expiration diagnostic, the ordinary Open action does not
    // invoke an expired grant even if the server permits clock skew.
    if(Date.now()>=Date.parse(capability.expires))return {allowed:false,reason:'expired'};
    const signer=await pwsRequireOwner(deps,recipient);
    deps.assert();
    if(Date.now()>=Date.parse(capability.expires))return {allowed:false,reason:'expired'};
    const response=await pwsGrantRequest(signer,'GET',scope.url,capability,{...deps,assert(){deps.assert();if(Date.now()>=Date.parse(capability.expires))throw Error('The test grant has expired.');}});
    if(response.status===404)return {allowed:false,status:404};
    pwsPrivateStatus(response,[200],'Delegated open failed',scope.url);
    if(response.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!==PWS_PRIVATE_TEST_MIME)
        throw Error('Unexpected media type for the synthetic document.');
    // Bound the response before decoding, even if Content-Length is absent.
    const stream=response.body?.getReader();
    if(!stream)throw Error('Synthetic response body is unavailable.');
    const expected=new TextEncoder().encode(PWS_PRIVATE_TEST_BODY);
    const bytes=new Uint8Array(expected.length);
    let length=0;
    try{
        while(true){
            const {done,value}=await stream.read();deps.assert();
            if(done)break;
            if(length+value.length>bytes.length)throw Error('Unexpected synthetic document size.');
            bytes.set(value,length);length+=value.length;
        }
    }finally{
        // Cancel unfinished streams without starting any additional request.
        try{await stream.cancel();}catch{}
        stream.releaseLock();
    }
    deps.assert();
    if(Date.now()>=Date.parse(capability.expires))return {allowed:false,reason:'expired'};
    if(length!==expected.length||bytes.some((byte,i)=>byte!==expected[i]))throw Error('Unexpected synthetic document contents.');
    // The exact matched bytes contain one known heading and paragraph. Return
    // plain text only; no grant, URL, remote markup, or identity crosses into the reader.
    const body=new TextDecoder().decode(bytes);
    return {allowed:true,status:200,document:{title:body.match(/<h1>([^<]+)<\/h1>/)[1],text:body.match(/<p>([^<]+)<\/p>/)[1]}};
}
async function pwsRevokeTestGrant(account,receipt,deps){
    const grant=receipt.capability,scope=await pwsValidateTestGrant(grant,grant.controller,receipt.encrypted===true);
    if(account.instance!==scope.space||account.pwsOwnerDid!==scope.owner)throw Error('Grant does not belong to this Space.');
    const saved=await pwsReadSavedAccount(pwsSpaceLocator(scope.space),deps);
    if(saved?.data.pwsOwnerDid!==scope.owner||saved.data.pwsStage!=='connected')throw Error('Saved Space changed.');
    const signer=await pwsRequireOwner(deps,scope.owner);
    const target=scope.space+'zcaps/revocations/'+encodeURIComponent(grant.id);
    const init=await pwsSignNativeRequest(signer,'POST',target,{body:JSON.stringify(grant),contentType:'application/json',capabilityInvocation:'zcap id="urn:zcap:root:'+encodeURIComponent(scope.space)+'",action="POST"'});
    init.referrerPolicy='no-referrer';deps.assert();
    const response=await deps.fetch(target,init);deps.assert();
    pwsPrivateStatus(response,[204],'Revocation not confirmed',target);
}
