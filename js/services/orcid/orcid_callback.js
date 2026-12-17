// Loaded only by shared redirect.html (or older callback.html) for an OpenID fragment. Never persist tokens.
function forwardOrcidOpenIdResult(hash,deps){
    const params=new URLSearchParams(hash.replace(/^#/,'')),state=params.get('state'),token=params.get('id_token');
    deps.clear();
    if(!state||state.length>200||(!params.has('error')&&(!token||token.length>16384)))throw new Error('Invalid ORCID sign-in response.');
    if(!deps.opener)throw new Error('The CList sign-in window is no longer available. Start again in CList.');
    deps.opener.postMessage({kind:'clist-orcid-openid',state,idToken:params.has('error')?null:token,error:params.has('error')?'denied':null},deps.origin);
    deps.message('Returning ORCID sign-in to CList…');
}
if(typeof document!=='undefined'&&document.getElementById('msg')){
    try{forwardOrcidOpenIdResult(location.hash,{origin:location.origin,opener:window.opener,
        clear:()=>history.replaceState(null,'',location.pathname),message:value=>{document.getElementById('msg').textContent=value;}});}
    catch(error){console.error('[ORCID callback]',error);document.getElementById('msg').textContent=error.message;}
}
