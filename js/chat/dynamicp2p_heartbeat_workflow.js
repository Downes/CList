// A heartbeat acknowledges activity; it does not confirm discussion publication.
async function sendP2pHeartbeat(target, deps) {
    if(target.member){
        const response=await postP2pLease(target.member,'heartbeat',{},deps.fetch);
        if(response.status===401)return 'expired';
        if([403,404].includes(response.status))return 'lease-expired';
        if(!response.ok)throw Error('Heartbeat returned HTTP '+response.status+'.');
        return 'accepted';
    }
    const response = await fetchDiscussionsAuthenticated(target.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + target.token },
        body: JSON.stringify({ name: target.name, application: 'p2p-chat', joinInfo: { peerId: target.peerId } })
    }, deps.fetch);
    if (response.status === 401) return 'expired';
    if (!response.ok) throw Error('Heartbeat returned HTTP ' + response.status + '.');
    return 'accepted';
}
