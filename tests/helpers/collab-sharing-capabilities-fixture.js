// Actual capability parser/transport with synthetic HTTP and ownership boundaries.
// No document, invitation, account, authorization or publication operations.
function sharingCapabilitiesBody() {
    return {contractVersion:1,formats:['richtext','slides','latex'],
        invitation:{supported:true,roles:['read','edit']},groupGrants:false,
        hostedEditingPolicy:true,revocationExpiry:true,
        hostedReaders:['richtext'],hostedEditors:['richtext']};
}
async function runSharingCapabilityChecks(check) {
    const body=sharingCapabilitiesBody();body.untrustedExtension='synthetic-private-token';
    const value=normalizeCollabSharingCapabilities(body);
    check(value.contractVersion===1,'contract version recognized');
    check(value.formats.join()==='richtext,slides,latex','storage formats retained');
    check(value.invitation.supported&&value.invitation.roles.join()==='read,edit','read and edit invitations recognized');
    check(value.hostedReaders.join()==='richtext'&&value.hostedEditors.join()==='richtext','format storage does not imply hosted Slides/LaTeX tools');
    check(value.groupGrants===false&&value.hostedEditingPolicy&&value.revocationExpiry,'implemented policy/revocation flags retained without group support');
    check(!JSON.stringify(value).includes('synthetic-private-token'),'unknown extension values excluded from capability projection');
    body.formats.push('future');body.invitation.roles.length=0;body.hostedReaders.length=0;
    check(value.formats.length===3&&value.invitation.roles.length===2&&value.hostedReaders.length===1,'returned arrays detached from source response');

    const invalid=[null,[],{},
        {...sharingCapabilitiesBody(),contractVersion:2},
        {...sharingCapabilitiesBody(),groupGrants:'false'},
        {...sharingCapabilitiesBody(),hostedEditingPolicy:null},
        {...sharingCapabilitiesBody(),revocationExpiry:undefined},
        {...sharingCapabilitiesBody(),formats:['richtext','richtext']},
        {...sharingCapabilitiesBody(),formats:['']},
        {...sharingCapabilitiesBody(),formats:['rich\ntext']},
        {...sharingCapabilitiesBody(),formats:['x'.repeat(129)]},
        {...sharingCapabilitiesBody(),invitation:{supported:true,roles:['admin']}},
        {...sharingCapabilitiesBody(),invitation:{supported:true,roles:['read','read']}},
        {...sharingCapabilitiesBody(),invitation:{supported:true,roles:[]}},
        {...sharingCapabilitiesBody(),hostedReaders:['missing-format']},
        {...sharingCapabilitiesBody(),hostedEditors:'richtext'}];
    for(const item of invalid){
        let rejected=false;try{normalizeCollabSharingCapabilities(item);}catch{rejected=true;}
        check(rejected,'malformed or unsupported capability response rejected');
    }

    let current=true,calls=[],jsonReads=0;
    const signal=new AbortController().signal;
    const deps={assertCurrent(){if(!current)throw Error('Expired capability request');},
        restBase:()=> 'https://capabilities.invalid',signal,token:'synthetic-private-token',
        fetch:async(url,options)=>{calls.push({url,options});return{ok:true,status:200,json:async()=>{jsonReads++;return sharingCapabilitiesBody();}};}};
    const received=await readCollabSharingCapabilities('wss://capabilities.invalid',deps);
    check(received.contractVersion===1&&calls.length===1&&jsonReads===1,'public discovery reads and validates one response');
    check(calls[0].url==='https://capabilities.invalid/api/capabilities','discovery uses selected server capability endpoint');
    check(!calls[0].options.headers?.Authorization&&!calls[0].options.headers?.authorization,
        'public discovery sends no account or invitation authorization');
    check(calls[0].options.cache==='no-store'&&calls[0].options.redirect==='error'&&calls[0].options.signal===signal,
        'discovery disables stale cache/redirects and forwards captured abort signal');
    check(calls[0].options.headers.Accept==='application/json'&&(!calls[0].options.method||calls[0].options.method==='GET'),
        'discovery is an explicit JSON read, not a write');

    deps.fetch=async()=>({ok:false,status:404,json:async()=>{throw Error('404 body must not be parsed');}});
    const legacy=await readCollabSharingCapabilities('wss://capabilities.invalid',deps);
    check(legacy.contractVersion===0&&!legacy.invitation.supported&&legacy.invitation.roles.length===0&&
        !legacy.groupGrants&&!legacy.hostedEditingPolicy&&!legacy.revocationExpiry&&legacy.formats.length===0&&
        legacy.hostedReaders.length===0&&legacy.hostedEditors.length===0,'only404 produces explicit unsupported legacy capability state');

    for(const status of [401,500]){
        deps.fetch=async()=>({ok:false,status});let rejected=false;
        try{await readCollabSharingCapabilities('wss://capabilities.invalid',deps);}catch{rejected=true;}
        check(rejected,'non404 server error does not silently permit legacy access');
    }
    deps.fetch=async()=>{throw Error('Network unavailable');};let rejected=false;
    try{await readCollabSharingCapabilities('wss://capabilities.invalid',deps);}catch{rejected=true;}
    check(rejected,'network error propagates rather than granting legacy fallback');
    deps.fetch=async()=>({ok:true,status:200,json:async()=>{throw Error('Invalid JSON');}});rejected=false;
    try{await readCollabSharingCapabilities('wss://capabilities.invalid',deps);}catch{rejected=true;}
    check(rejected,'invalid JSON is not treated as unsupported legacy service');

    let transports=0;current=false;deps.fetch=async()=>{transports++;return{ok:true,status:200,json:async()=>sharingCapabilitiesBody()};};rejected=false;
    try{await readCollabSharingCapabilities('wss://capabilities.invalid',deps);}catch{rejected=true;}
    check(rejected&&transports===0,'expired caller cannot dispatch capability request');
    current=true;jsonReads=0;deps.fetch=async()=>{current=false;return{ok:true,status:200,json:async()=>{jsonReads++;return sharingCapabilitiesBody();}};};rejected=false;
    try{await readCollabSharingCapabilities('wss://capabilities.invalid',deps);}catch{rejected=true;}
    check(rejected&&jsonReads===0,'caller expiry during fetch prevents response consumption');
    current=true;deps.fetch=async()=>({ok:true,status:200,json:async()=>{current=false;return sharingCapabilitiesBody();}});rejected=false;
    try{await readCollabSharingCapabilities('wss://capabilities.invalid',deps);}catch{rejected=true;}
    check(rejected,'caller expiry during JSON decoding prevents accepted capability result');
}
