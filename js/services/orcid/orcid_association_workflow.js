// Public read transport; no credentials, proxy or identity-token exchange.
async function readOrcidPublicRecord(uri,{fetch,signal,assertCurrent}){
    const canonical=canonicalOrcid(uri);assertCurrent();
    const response=await fetch('https://pub.orcid.org/v3.0/'+canonical.slice(18)+'/record',{
        headers:{Accept:'application/json'},credentials:'omit',referrerPolicy:'no-referrer',signal
    });assertCurrent();
    if(!response.ok)throw new Error('ORCID public profile request failed (HTTP '+response.status+').');
    const record=await response.json();assertCurrent();
    if(!record||typeof record!=='object'||Array.isArray(record))throw new Error('Invalid ORCID public profile.');
    return record;
}
