// ORCID-only OpenID identity verification. No API access token or token endpoint.
function orcidJwtBytes(value){
    if(typeof value!=='string'||!/^[A-Za-z0-9_-]+$/.test(value))throw new Error('Invalid ORCID identity token.');
    return Uint8Array.from(atob(value.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-value.length%4)%4)),c=>c.charCodeAt(0));
}
async function verifyOrcidIdentityToken(token,options,deps){
    if(typeof token!=='string'||token.length>16384)throw new Error('Invalid ORCID identity token.');
    const parts=token.split('.');if(parts.length!==3)throw new Error('Invalid ORCID identity token.');
    const json=value=>JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(orcidJwtBytes(value)));
    const header=json(parts[0]),claims=json(parts[1]);
    if(header.alg!=='RS256'||typeof header.kid!=='string'||header.crit||header.b64===false)throw new Error('Unsupported ORCID identity signature.');
    const response=await deps.fetch('https://orcid.org/oauth/jwks',{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-cache',redirect:'error',signal:options.signal});
    if(!response.ok)throw new Error('Could not read ORCID signing keys.');
    const text=await response.text();if(text.length>65536)throw new Error('Invalid ORCID signing keys.');
    const keys=JSON.parse(text).keys;if(!Array.isArray(keys)||keys.length>32)throw new Error('Invalid ORCID signing keys.');
    const matching=keys.filter(k=>k.kid===header.kid&&k.kty==='RSA'&&(!k.alg||k.alg==='RS256')&&(!k.use||k.use==='sig')&&(!k.key_ops||k.key_ops.includes('verify')));
    if(matching.length!==1||orcidJwtBytes(matching[0].n).length<256)throw new Error('Unknown ORCID signing key.');
    const key=await deps.subtle.importKey('jwk',matching[0],{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
    if(!await deps.subtle.verify('RSASSA-PKCS1-v1_5',key,orcidJwtBytes(parts[2]),new TextEncoder().encode(parts[0]+'.'+parts[1])))throw new Error('Invalid ORCID identity signature.');
    const now=deps.now()/1000,audience=claims.aud,allowed=typeof audience==='string'?audience===options.clientId:Array.isArray(audience)&&audience.includes(options.clientId);
    if(claims.iss!=='https://orcid.org'||!allowed||!audience?.length||(Array.isArray(audience)&&audience.length>1&&claims.azp!==options.clientId)||(claims.azp!==undefined&&claims.azp!==options.clientId)||claims.nonce!==options.nonce)throw new Error('ORCID identity does not match this sign-in.');
    if(!Number.isFinite(claims.exp)||claims.exp<=now||!Number.isFinite(claims.iat)||claims.iat>now+60||claims.iat<now-600||(claims.nbf!==undefined&&(!Number.isFinite(claims.nbf)||claims.nbf>now+60)))throw new Error('ORCID sign-in expired. Try again.');
    return {orcidId:canonicalOrcid(claims.sub).slice(18)};
}
function startOrcidOpenId(options,deps){
    const state=deps.random(),nonce=deps.random(),win=options.popup,abort=new AbortController();
    let finished=false,processing=false,timer,poll,resolve,reject;
    const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});
    const complete=(error,result)=>{if(finished)return;finished=true;abort.abort();deps.unlisten(receive);if(timer)deps.clearTimer(timer);if(poll)deps.clearInterval(poll);try{win.close();}catch{}if(error)reject(error);else resolve(result);};
    const receive=async event=>{
        if(finished||processing||event.origin!==options.origin||event.source!==win||event.data?.kind!=='clist-orcid-openid'||event.data.state!==state)return;
        processing=true;
        try{if(!options.isCurrent())throw new Error('The account form or CList login changed.');
            if(event.data.error)throw new Error('ORCID sign-in was cancelled or denied.');
            const result=await verifyOrcidIdentityToken(event.data.idToken,{clientId:options.clientId,nonce,signal:abort.signal},deps);
            if(!options.isCurrent())throw new Error('The account form or CList login changed.');complete(null,result);
        }catch(error){complete(error);}
    };
    try{
        if(!win)throw new Error('Allow popups to sign in with ORCID.');
        if(!/^APP-[A-Za-z0-9-]{6,100}$/.test(options.clientId))throw new Error('Enter the public ORCID application client ID (APP-…).');
        if(new URL(options.origin).protocol!=='https:')throw new Error('ORCID sign-in requires HTTPS.');
        deps.listen(receive);
        timer=deps.timer(()=>complete(new Error('ORCID sign-in timed out. Try again.')),600000);
        poll=deps.interval(()=>{if(!options.isCurrent())complete(new Error('The account form or CList login changed.'));else if(win.closed&&!processing)complete(new Error('ORCID sign-in window closed.'));},500);
        const params=new URLSearchParams({client_id:options.clientId,response_type:'id_token',scope:'openid',redirect_uri:options.origin+'/redirect.html',state,nonce,show_login:options.register?'false':'true'});
        win.location.replace('https://orcid.org/oauth/authorize?'+params);
    }catch(error){complete(error);}
    return {promise,cancel:()=>complete(new Error('ORCID sign-in cancelled.'))};
}
