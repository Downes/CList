/// <reference path="../../core/clist-types.js" />
// Native PWS v0.5 setup transport. No credentials in discovery or ordinary reads.
// This server's hosted PWS and the kvstore that issues its admin tokens, from defaults.js.
// '' when blank or invalid, so every hosted-provisioning check fails closed.
const PWS_HOSTED_ORIGIN = pwsDefaultOrigin('PWS');
const PWS_HOSTED_ISSUER = pwsDefaultOrigin('KVSTORE');
/** @param {string} key @returns {string} */
function pwsDefaultOrigin(key) {
    try { const url=new URL(String(window.CList.defaults?.[key] ?? '').trim()); return url.protocol==='https:'&&!url.username&&!url.password&&!url.search&&!url.hash?url.origin:''; } catch { return ''; }
}
const PWS_SPACE_ID = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}$/;

/** @param {string} value @returns {CListPwsSpaceLocator} */
function pwsSpaceLocator(value) {
    let url;
    try { url = new URL(value); } catch { throw new Error('Enter a valid HTTPS Space URL.'); }
    const match = /^\/space\/([^/]+)\/?$/.exec(url.pathname);
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || !match || !PWS_SPACE_ID.test(match[1]))
        throw new Error('Use an HTTPS Space URL ending in /space/<id>/.');
    return { origin:url.origin, id:match[1], url:`${url.origin}/space/${match[1]}/` };
}

function pwsSetupRequest(method, headers = {}, body) {
    return {method, headers, body, credentials:'omit', redirect:'error', cache:'no-store'};
}

/** @param {CListPwsSigner} signer */
async function pwsSignSetupRequest(signer, method, target, data, now = Date.now()) {
    const url = new URL(target);
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash ||
        !(method === 'GET' && target === pwsSpaceLocator(target.slice(0,-4)).url+'meta' ||
          method === 'POST' && target === PWS_HOSTED_ORIGIN+'/spaces/')) throw new Error('Invalid PWS setup target.');
    return pwsSignNativeRequest(signer,method,target,method==='POST'?{body:JSON.stringify(data),contentType:'application/json'}:{},now);
}

// Call only after the operation-specific target/method has been validated.
async function pwsSignNativeRequest(signer,method,target,{body,contentType,precondition,capabilityInvocation}={},now=Date.now()){
    const url=new URL(target);
    if (!/^did:key:z6Mk[1-9A-HJ-NP-Za-km-z]+$/.test(signer.did) || signer.keyId !== signer.did+'#'+signer.did.slice(8))
        throw new Error('Invalid PWS signer.');
    const created = Math.floor(now/1000), expires = created+120;
    const invocation = capabilityInvocation ?? `zcap id="urn:zcap:root:${encodeURIComponent(target)}",action="${method}"`;
    const headers = {Accept:'application/json','Capability-Invocation':invocation};
    const covered = [['(key-id)',signer.keyId],['(created)',String(created)],['(expires)',String(expires)],
        ['(request-target)',method.toLowerCase()+' '+url.pathname],['host',url.host],['capability-invocation',invocation]];
    if (body!==undefined) {
        const hash = new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(body)));
        headers['Content-Type'] = contentType;
        headers.Digest = 'mh=u'+btoa(String.fromCharCode(0x12,0x20,...hash)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
        covered.push(['content-type',headers['Content-Type']],['digest',headers.Digest]);
    }
    if(precondition){
        const [name,value]=precondition;
        if(!['If-Match','If-None-Match'].includes(name)||typeof value!=='string'||/[\r\n]/.test(value))throw Error('Invalid PWS precondition.');
        headers[name]=value;covered.push([name.toLowerCase(),value]);
    }
    const signature = await signer.sign(covered.map(([name,value])=>`${name}: ${value}`).join('\n'));
    headers.Authorization = `Signature keyId="${signer.keyId}",headers="${covered.map(([name])=>name).join(' ')}",signature="${signature}",created="${created}",expires="${expires}"`;
    return pwsSetupRequest(method,headers,body);
}

async function pwsDiscoverSpaceProvider(locator, deps, requiredFeatures=['metadata']) {
    deps.assert();
    const response = await deps.fetch(locator.origin+'/service',pwsSetupRequest('GET',{Accept:'application/json'}));
    deps.assert();
    if (!response.ok) throw new Error(`PWS discovery failed (HTTP ${response.status}).`);
    const info = await response.json(); deps.assert();
    if (!info.specs?.['https://w3id.org/pws']?.some?.(s=>s.version==='0.5' && s.spaces===locator.origin+'/spaces/' && requiredFeatures.every(feature=>s.features?.includes(feature))) ||
        !info.specs?.['https://w3id.org/pws/authz-profile']?.some?.(s=>['0.1','0.2'].includes(s.version) && s.signatureAlgorithms?.includes('EdDSA')))
        throw new Error('This provider does not advertise the supported PWS v0.5 authentication and metadata profile.');
}

async function pwsReadOwnedSpace(locator, signer, deps) {
    const target = locator.url+'meta';
    const request = await pwsSignSetupRequest(signer,'GET',target);
    deps.assert();
    const response = await deps.fetch(target,request); deps.assert();
    if (response.status===404) throw new Error('Space is absent or access is denied. Check the URL and recover the original PWS key.');
    if (!response.ok) throw new Error(`PWS Space check failed (HTTP ${response.status}).`);
    const info = await response.json(); deps.assert();
    if (info.id!==locator.id || info.controller!==signer.did || !Array.isArray(info.type) || !info.type.includes('Space'))
        throw new Error('The Space is not controlled by this PWS identity.');
    return {id:locator.id,url:locator.url,did:signer.did};
}

async function pwsCreateHostedSpace(locator, signer, title, deps) {
    if (locator.origin!==PWS_HOSTED_ORIGIN || deps.issuer!==PWS_HOSTED_ISSUER || !deps.token || /[\s,]/.test(deps.token))
        throw new Error('Hosted provisioning requires the configured hosted CList administrator session.');
    const target = PWS_HOSTED_ORIGIN+'/spaces/';
    const request = await pwsSignSetupRequest(signer,'POST',target,{id:locator.id,type:['Space'],name:title,controller:signer.did});
    deps.assert();
    request.headers['X-CList-Authorization'] = 'Bearer '+deps.token;
    let response;
    try { response = await deps.fetch(target,request); }
    catch { throw new Error('Space creation outcome unknown. Check connection; do not create another Space.'); }
    deps.assert();
    if (response.status!==201) {
        const error = new Error(`Space creation returned HTTP ${response.status}. ${response.status===403?'Check administrator access and provisioning settings.':'Check the saved Space before further action.'}`);
        error.provisioningDenied = response.status===403;
        throw error;
    }
}
