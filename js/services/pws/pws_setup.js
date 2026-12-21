/// <reference path="../../core/clist-types.js" />
// Account preparation and durable Space creation intent. No UI or eager effects.
function pwsCaptureSetup(isCurrent = () => true) {
    const clist = window.CList, use = clist.serviceAccess?.capture('PWS');
    if (!use) throw new Error('PWS service policy is unavailable.');
    const current = () => isCurrent() && use.current();
    const storage = capturePwsIdentityStorage(current), kv = clist.storage.kv;
    const issuer = clist.config.flaskSiteUrl;
    const token = getSiteSpecificCookie(issuer,clist.keys.ACCESS_TOKEN);
    return {storage,kv,issuer,token,assert:storage.assertCurrent,fetch:(...args)=>fetch(...args)};
}

async function pwsReadSavedAccount(locator, deps) {
    deps.assert();
    const row = await deps.kv.get(locator.url); deps.assert();
    if (!row) return null;
    const key = await pwsIdentityEncryptionKey(deps.storage);
    const data = JSON.parse(await decryptWithKey(key,row.value)); deps.assert();
    if (data.type!=='PWS' || data.instance!==locator.url) throw new Error('The Space URL is already used by a different account.');
    return {data,ciphertext:row.value};
}

async function pwsRequireOwner(deps, expectedDid) {
    const signer = await readPwsIdentity(deps.storage); deps.assert();
    if (!signer) throw new Error('No PWS key is stored. Recover the original encrypted account backup before connecting an existing Space.');
    if (expectedDid && signer.did!==expectedDid) throw new Error('The saved Space belongs to a different PWS identity. Recover the original key.');
    return signer;
}

async function pwsPrepareNewSpace(deps) {
    if (deps.issuer!==PWS_HOSTED_ISSUER) throw new Error('Hosted Space creation requires the hosted administrator account.');
    let signer = await readPwsIdentity(deps.storage);
    if (!signer) {
        // A missing key with known Space records is a recovery problem, not a new identity.
        const rows = await deps.kv.list(); deps.assert();
        if (!Array.isArray(rows)) throw new Error('Could not inspect existing PWS accounts.');
        for (const row of rows) {
            try { pwsSpaceLocator(row.key); } catch { continue; }
            throw new Error('A saved Space exists but the PWS key is missing. Recover the original key before preparing a new Space.');
        }
        signer = await ensurePwsIdentity(deps.storage);
    }
    deps.assert();
    return {url:PWS_HOSTED_ORIGIN+'/space/'+crypto.randomUUID()+'/',did:signer.did};
}

// Normal account Save: an external connection is verified, or a new intent is
// saved without provisioning. No remote mutation from a generic account Save.
/** @param {CListAccountData} data @returns {Promise<CListAccountData>} */
async function pwsPrepareAccountData(data, deps) {
    const locator = pwsSpaceLocator(data.instance);
    if (data.instance!==locator.url) throw new Error('Use the canonical Space URL with a trailing slash.');
    const existing = await pwsReadSavedAccount(locator,deps);
    const signer = await pwsRequireOwner(deps,existing?.data.pwsOwnerDid || data.pwsOwnerDid);
    let stage;
    if (existing) {
        if (!['prepared','attempted','denied','connected'].includes(existing.data.pwsStage) || !existing.data.pwsOwnerDid)
            throw new Error('The saved PWS account is incomplete. Check its identity before editing.');
        stage = existing.data.pwsStage; // Do not reset a durable provisioning receipt on edit.
    } else if (data.pwsStage==='prepared' && data.pwsPreparedUrl===locator.url && data.pwsOwnerDid===signer.did && locator.origin===PWS_HOSTED_ORIGIN) {
        stage = 'prepared';
    } else {
        await pwsDiscoverSpaceProvider(locator,deps);
        await pwsReadOwnedSpace(locator,signer,deps);
        stage = 'connected';
    }
    deps.assert();
    // No publishing permission until the publishing adapter is integrated.
    const result = {...data,instance:locator.url,pwsOwnerDid:signer.did,pwsStage:stage,permissions:''};
    delete result.pwsPreparedUrl;
    return result;
}

async function pwsChangeSavedStage(locator, previous, stage, deps) {
    deps.assert();
    const key = await pwsIdentityEncryptionKey(deps.storage);
    const data = {...previous.data,pwsStage:stage};
    const ciphertext = await encryptWithKey(key,JSON.stringify(data)); deps.assert();
    const present = await deps.kv.get(locator.url); deps.assert();
    if (present?.value!==previous.ciphertext) throw new Error('The saved PWS account changed. Reopen it before continuing.');
    await deps.kv.update(locator.url,ciphertext); deps.assert();
    const confirmed = await deps.kv.get(locator.url); deps.assert();
    if (confirmed?.value!==ciphertext) throw new Error('Account change could not be confirmed. Reopen the saved account and check connection.');
    return {data,ciphertext};
}

async function pwsCheckConnection(spaceUrl, expectedDid, deps) {
    const locator = pwsSpaceLocator(spaceUrl), saved = await pwsReadSavedAccount(locator,deps);
    if (!saved || saved.data.pwsOwnerDid!==expectedDid) throw new Error('The saved Space account changed. Reopen it.');
    const signer = await pwsRequireOwner(deps,expectedDid);
    await pwsDiscoverSpaceProvider(locator,deps);
    await pwsReadOwnedSpace(locator,signer,deps);
    return saved.data.pwsStage==='connected' ? saved.data : (await pwsChangeSavedStage(locator,saved,'connected',deps)).data;
}

async function pwsProvisionSavedSpace(spaceUrl, expectedDid, deps) {
    const locator = pwsSpaceLocator(spaceUrl);
    if (locator.origin!==PWS_HOSTED_ORIGIN || deps.issuer!==PWS_HOSTED_ISSUER || !deps.token) throw new Error('Only the hosted administrator session can provision this Space.');
    const saved = await pwsReadSavedAccount(locator,deps);
    if (!saved || saved.data.pwsOwnerDid!==expectedDid || !['prepared','denied'].includes(saved.data.pwsStage))
        throw new Error('Creation is not ready or was already attempted. Check connection instead.');
    const signer = await pwsRequireOwner(deps,expectedDid);
    await pwsDiscoverSpaceProvider(locator,deps);
    // Persist and confirm the attempt before POST. Lost response or reload never
    // generates a different ID, and an attempted account cannot repeat POST.
    const attempted = await pwsChangeSavedStage(locator,saved,'attempted',deps);
    try { await pwsCreateHostedSpace(locator,signer,saved.data.title,deps); }
    catch (error) {
        // A definite admin-policy rejection permits an explicit later retry of
        // the same ID; every other outcome remains attempted.
        if (error.provisioningDenied) await pwsChangeSavedStage(locator,attempted,'denied',deps);
        throw error;
    }
    await pwsReadOwnedSpace(locator,signer,deps);
    return (await pwsChangeSavedStage(locator,attempted,'connected',deps)).data;
}
