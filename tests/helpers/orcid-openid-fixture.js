// Real RSA signatures; simulated signing-key HTTP and popup messages only.
async function runOrcidOpenIdChecks(check,cryptoApi){
    const pair=await cryptoApi.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
    const jwk={...await cryptoApi.subtle.exportKey('jwk',pair.publicKey),kid:'test-key',alg:'RS256',use:'sig'};
    const b64=bytes=>btoa(String.fromCharCode(...bytes)).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
    const encode=value=>b64(new TextEncoder().encode(JSON.stringify(value)));
    const now=Date.now(),base={iss:'https://orcid.org',aud:'APP-test-client',nonce:'nonce',sub:'0000-0002-1825-0097',iat:Math.floor(now/1000),exp:Math.floor(now/1000)+120};
    const sign=async claims=>{const input=encode({alg:'RS256',kid:'test-key'})+'.'+encode(claims);return input+'.'+b64(new Uint8Array(await cryptoApi.subtle.sign('RSASSA-PKCS1-v1_5',pair.privateKey,new TextEncoder().encode(input))));};
    let requests=0;
    const deps={fetch:async(url,options)=>{check(url==='https://orcid.org/oauth/jwks'&&options.credentials==='omit','direct anonymous signing keys');requests++;return {ok:true,text:async()=>JSON.stringify({keys:[jwk]})};},subtle:cryptoApi.subtle,now:()=>now};
    const options={clientId:base.aud,nonce:'nonce'};
    const verified=await verifyOrcidIdentityToken(await sign(base),options,deps);check(verified.orcidId===base.sub&&!verified.idToken,'verified iD only');
    for(const [label,changes] of [['nonce',{nonce:'other'}],['issuer',{iss:'https://other.invalid'}],['audience',{aud:'other'}],['expiry',{exp:0}],['issued at',{iat:0}],['authorized party',{aud:[base.aud,'other'],azp:'other'}],['subject',{sub:'0000-0002-1825-0098'}]]){
        let failed=false;try{await verifyOrcidIdentityToken(await sign({...base,...changes}),options,deps);}catch{failed=true;}check(failed,'reject '+label);
    }
    let bad=false;const valid=await sign(base),parts=valid.split('.');parts[1]=encode({...base,sub:'0000-0001-5109-3700'});
    try{await verifyOrcidIdentityToken(parts.join('.'),options,deps);}catch{bad=true;}check(bad,'tampering rejected');
    let listener,polls=[],timers=[],removed=0,url,current=true,closed=0;
    const popup={closed:false,location:{replace:value=>{url=value;}},close:()=>closed++};
    const flowDeps={...deps,random:(()=>{let n=0;return()=>++n===1?'state':'nonce';})(),listen:fn=>{listener=fn;},unlisten:()=>removed++,timer:fn=>{timers.push(fn);return timers.length;},clearTimer(){},interval:fn=>{polls.push(fn);return polls.length;},clearInterval(){}};
    const flow=startOrcidOpenId({clientId:base.aud,popup,origin:'https://localhost:51888',isCurrent:()=>current},flowDeps);
    const parsed=new URL(url);check(parsed.searchParams.get('redirect_uri')==='https://localhost:51888/redirect.html'&&parsed.searchParams.get('scope')==='openid'&&parsed.searchParams.get('response_type')==='id_token','shared callback and identity-only scope');
    const result={kind:'clist-orcid-openid',state:'state',idToken:await sign(base)};
    const before=requests;
    await listener({origin:'https://wrong.invalid',source:popup,data:result});await listener({origin:'https://localhost:51888',source:{},data:result});await listener({origin:'https://localhost:51888',source:popup,data:{...result,state:'wrong'}});
    check(requests===before,'wrong origin/window/state ignored');
    const event={origin:'https://localhost:51888',source:popup,data:result};await Promise.all([listener(event),listener(event)]);
    check((await flow.promise).orcidId===base.sub&&requests===before+1,'single-use verified response');check(removed===1&&closed===1,'popup and listeners cleaned');
    current=false;const stale=startOrcidOpenId({clientId:base.aud,popup,origin:'https://localhost:51888',isCurrent:()=>current},flowDeps);const rejection=stale.promise.catch(()=>true);polls.at(-1)();check(await rejection,'changed session cancelled');
    let sent,cleared=false;forwardOrcidOpenIdResult('#state=state&id_token=abc',{origin:'https://localhost:51888',clear:()=>cleared=true,opener:{postMessage:(data,origin)=>sent={data,origin}},message(){}});
    check(cleared&&sent.data.idToken==='abc'&&sent.origin==='https://localhost:51888','callback clears fragment and forwards only to same origin');
}
