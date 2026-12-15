/// <reference path="../core/clist-types.js" />
// Explicit Following reads/deletes. Dependencies capture storage/session ownership.
const FOLLOWING_KEY_PREFIX = 'social:following:';
/** @returns {Promise<{items:CListFollowingEntry[],warnings:string[]}>} */
async function readFollowingEntries({list,getKey,decrypt,assertCurrent}) {
    assertCurrent(); const records = await list(); assertCurrent();
    const stored = records.filter(record=>record.key.startsWith(FOLLOWING_KEY_PREFIX));
    if (!stored.length) return {items:[],warnings:[]};
    const key = await getKey(); assertCurrent();
    if (!key) throw new Error('Encryption key not available — please log in again.');
    const items = [], warnings = [];
    for (const record of stored) {
        let did = record.key.slice(FOLLOWING_KEY_PREFIX.length);
        try { const text = await decrypt(key,record.value); assertCurrent(); did = JSON.parse(text).did || did; }
        catch (error) { assertCurrent(); warnings.push('A follow entry could not be decrypted; its stored identity is shown.'); }
        items.push({key:record.key,did:String(did)});
    }
    return {items,warnings};
}
async function removeFollowingEntry(key,{remove,assertCurrent}) {
    if (typeof key !== 'string' || !key.startsWith(FOLLOWING_KEY_PREFIX) || key.length===FOLLOWING_KEY_PREFIX.length) throw new Error('Invalid follow entry.');
    assertCurrent(); await remove(key);
}


// Read only one explicitly selected identity's advertised public outbox. No credentials,
// follower list, invitation resolution, background refresh or implicit pagination.
async function readFollowingDocumentAnnouncements(did,deps) {
    deps.assertCurrent();
    const parts=typeof did==='string'?/^did:web:([a-z0-9.-]+):users:([^:]+)$/i.exec(did):null;
    if(!parts)throw Error('Announcement discovery currently supports CList did:web user profiles only.');
    let username;try{username=decodeURIComponent(parts[2]);}catch{throw Error('Invalid followed identity.');}
    if(!username||/[\/\\\u0000-\u001f]/.test(username)||['.','..'].includes(username))throw Error('Invalid followed identity.');
    const read=async url=>{
        const parsed=new URL(url);
        const local=['localhost','127.0.0.1','[::1]'].includes(parsed.hostname);
        if((parsed.protocol!=='https:'&&!(local&&parsed.protocol==='http:'))||parsed.username||parsed.password||parsed.hash)throw Error('The identity advertised an unsupported public feed URL.');
        deps.assertCurrent();const response=await deps.fetch(parsed.href,{method:'GET',headers:{Accept:'application/json'},credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',...(deps.signal?{signal:deps.signal}:{})});
        deps.assertCurrent();if(!response.ok)throw Error('Could not read public announcements (HTTP '+response.status+').');
        const body=await response.json();deps.assertCurrent();return body;
    };
    const profile=await read('https://'+parts[1]+'/users/'+encodeURIComponent(username)+'/did.json');
    if(!profile||profile.id!==did||!Array.isArray(profile.service))throw Error('The published identity profile does not match this follow.');
    const service=profile.service.find(item=>item.id===did+'#pages-outbox'&&item.type==='OrderedCollection'&&typeof item.serviceEndpoint==='string');
    if(!service)return {items:[],warnings:['This identity has no advertised public announcement outbox.']};
    const outbox=await read(service.serviceEndpoint);
    if(!outbox||outbox.type!=='OrderedCollection'||!Array.isArray(outbox.orderedItems))throw Error('The identity returned an unsupported public outbox.');
    const items=[],seen=new Set(),warnings=[];
    if(outbox.orderedItems.length>200)warnings.push('Only the first 200 outbox entries were read.');
    for(const activity of outbox.orderedItems.slice(0,200)){
        if(activity?.type!=='Create'||!activity.object?.clistAnnouncement)continue;
        try{
            const announcement=deps.normalize(activity.object.clistAnnouncement);
            if(activity.id!==announcement.id||activity.object.id!==announcement.document.id||activity.object.url!==announcement.invitation.link||
                (announcement.author&&announcement.author.did!==did)||(activity.attributedTo&&activity.attributedTo!==did))throw Error('Mismatched announcement.');
            if(seen.has(announcement.id))continue;seen.add(announcement.id);items.push(announcement);
        }catch{warnings.push('A malformed or mismatched document announcement was skipped.');}
    }
    return {items,warnings};
}
