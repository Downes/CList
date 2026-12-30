// Explicit directory writes. HTTP acceptance is independent of response bodies/local effects.
async function writeP2pDiscussion(operation, { fetch }) {
    if(operation.member){
        try{
            const response=await postP2pLease(operation.member,operation.kind,operation.kind==='create'?{name:operation.name,public:operation.public}:{},fetch);
            if(response.ok)return {status:'accepted',message:''};
            const rejected=response.status>=400&&response.status<500&&response.status!==408;
            let message='Discussion service returned HTTP '+response.status+'.';
            if(operation.kind==='create'&&response.status===429){
                // Accept only the documented limit messages; arbitrary server
                // text must not enter the UI or change the write receipt.
                message='Discussion limit reached.';
                try{
                    const data=await response.json();
                    if(['Discussion limit reached for this kvstore','Account discussion limit reached'].includes(data?.error))message=data.error+'.';
                }catch(_error){}
            }
            return {status:rejected?'rejected':'uncertain',message};
        }catch(error){return {status:'uncertain',message:error.message||String(error)};}
    }
    const body = operation.kind === 'create'
        ? { name: operation.name, application: 'p2p-chat', joinInfo: { peerId: operation.peerId }, public: operation.public }
        : { name: operation.name };
    let response;
    try {
        response = await fetchDiscussionsAuthenticated(operation.url, { method: operation.kind === 'create' ? 'POST' : 'DELETE',
            headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (operation.token || '') }, body: JSON.stringify(body) }, fetch);
    } catch (error) { return { status: 'uncertain', message: error.message || String(error) }; }
    if (response.ok) return { status: 'accepted', message: '' };
    const rejected = response.status >= 400 && response.status < 500 && response.status !== 408;
    return { status: rejected ? 'rejected' : 'uncertain', message: 'Discussion service returned HTTP ' + response.status + '.' };
}
