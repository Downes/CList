/// <reference path="../core/clist-types.js" />
// Directory transport and private participant leases. No PeerJS or DOM.
/** @returns {Promise<{kind:('ready'|'login'),items:CListDiscussionEntry[]}>} */
async function fetchP2pDiscussions(request, { fetch, signal }) {
    const response = await fetchDiscussionsAuthenticated(request.url, { method: 'GET', signal,
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (request.token || '') } }, fetch);
    if (response.status === 401) return { kind: 'login', items: [] };
    if (!response.ok) throw Error('Could not load discussions (HTTP ' + response.status + ').');
    const rows = await response.json();
    if (request.url.endsWith('/api/discussions/p2p')) {
        if (rows?.protocol !== 'clist-p2p-leases-v1' || !Array.isArray(rows.rooms)) throw Error('Unsupported discussion directory protocol.');
        const now = Math.floor(Date.now()/1000);
        return {kind:'ready', items:rows.rooms.flatMap(room=>{
            if (!room || room.application!=='p2p-chat' || !p2pRoomId(room.roomId) || typeof room.name!=='string' || !room.name.trim() || !Array.isArray(room.participants)) return [];
            const seen=new Set(), participants=room.participants.filter(p=>{
                if(!p || !p2pLeasePeer(p.peerId) || !Number.isFinite(p.expiresAt) || p.expiresAt<=now || seen.has(p.peerId))return false;
                seen.add(p.peerId);return true;
            });
            return participants.length?[{name:room.name,roomId:room.roomId,peerId:participants[0].peerId,participants,public:room.public===true}]:[];
        })};
    }
    if (!Array.isArray(rows) || rows.some(row => !row || typeof row.name !== 'string' || !row.name.trim()
        || typeof row.application !== 'string')) throw Error('The server returned an invalid discussion list.');
    // The Discussions directory uses Unix seconds and a five-minute heartbeat lifetime.
    // Preserve compatibility with directories that omit timestamps.
    const cutoff=Math.floor(Date.now()/1000)-300;
    // The board can list rooms for other applications too; this chat only knows how to join p2p-chat ones.
    return { kind: 'ready', items: rows
        .filter(row => row.application === 'p2p-chat' && typeof row.joinInfo?.peerId === 'string' && row.joinInfo.peerId.trim() &&
            (row.timestamp==null || (typeof row.timestamp==='number' && Number.isFinite(row.timestamp) && row.timestamp>=cutoff)))
        .map(row => ({ name: row.name, peerId: row.joinInfo.peerId })) };
}

function p2pRoomId(id){return typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id);}
function p2pLeasePeer(id){return typeof id==='string'&&/^[A-Za-z0-9_-]{1,256}$/.test(id);}
function p2pLeaseSecret(value){return typeof value==='string'&&/^[0-9a-f]{64}$/.test(value);}
function newP2pLease(){return Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');}
// Secrets and captured request never enter DOM, packets (except admission ticket),
// CList.state or durable account records.
let _p2pRoomMembership=null;
function p2pLeaseRequest(request){return request?.url?.endsWith('/api/discussions/p2p')===true;}
function makeP2pMembership(request,session,roomId,name,peerId){
    const source=discussionsAccountSource();
    return {url:request.url,token:request.token,roomId,name,peerId,lease:newP2pLease(),session,
        current:()=>session.isCurrent()&&session.resources.peer?.id===peerId&&discussionsAccountSource()===source};
}
async function postP2pLease(membership,action,extra={},send=fetch){
    return fetchDiscussionsAuthenticated(membership.url,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+(membership.token||'')},
        body:JSON.stringify({...extra,action,roomId:membership.roomId,peerId:membership.peerId,lease:membership.lease})},send);
}
function releaseP2pMembership(membership){
    if(!membership)return;
    if(_p2pRoomMembership===membership)_p2pRoomMembership=null;
    // Only release the exact originally authorized participant; no retry or
    // new credentials on teardown. An unsuccessful release expires naturally.
    return postP2pLease(membership,'leave').catch(()=>{});
}
async function issueP2pAdmissionTicket(membership,roomId,remote,current){
    if(!membership||membership!==_p2pRoomMembership||membership.leaving||membership.expired||!membership.current()||!current()||roomId!==membership.roomId||!p2pLeasePeer(remote))throw Error('Discussion is no longer available.');
    const response=await postP2pLease(membership,'admit',{targetPeerId:remote});
    if(!response.ok)throw Error('Could not register chat admission (HTTP '+response.status+').');
    const data=await response.json();
    if(!current()||membership!==_p2pRoomMembership||membership.leaving||!membership.current()||data.roomId!==roomId||!p2pLeaseSecret(data.ticket))throw Error('Discussion admission changed.');
    return data.ticket;
}
async function redeemP2pAdmissionTicket(detail,session,roomId,ticket,current){
    if(!detail||detail.roomId!==roomId||!p2pRoomId(roomId)||!p2pLeaseSecret(ticket)||!p2pLeaseRequest(detail.request)||!detail.request.current()||!current()||_p2pRoomMembership)throw Error('Invalid discussion admission.');
    const member=makeP2pMembership(detail.request,session,roomId,detail.name,session.resources.peer.id);
    try{
        const response=await postP2pLease(member,'join',{ticket});
        if(!response.ok)throw Error('Could not join discussion (HTTP '+response.status+').');
        if(!current()||!member.current()||!detail.request.current()||_p2pRoomMembership)throw Error('Discussion changed during admission.');
        _p2pRoomMembership=member;
        return member;
    }catch(error){await releaseP2pMembership(member);throw error;}
}
