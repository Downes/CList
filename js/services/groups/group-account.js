/// <reference path="../../core/clist-types.js" />
//  group-account.js  -  Account schema, help, hooks, and setup flow for CList Groups
//  Implements CList Groups Specification v1.0 (draft)
//
//  Copyright Stephen Downes 2026
//  Licensed under Creative Commons Attribution 4.0 International https://creativecommons.org
//
//  This software carries NO WARRANTY OF ANY KIND.
//  This software is provided "AS IS," and you, its user, assume all risks when using it.

window.CList = window.CList || {};
window.CList.schemas = window.CList.schemas || {};
window.CList.accountHooks = window.CList.accountHooks || {};
window.CList.accountFlows = window.CList.accountFlows || {};

(function () {
    const GROUP_DID_RE = /^did:(key:z6Mk[1-9A-HJ-NP-Za-km-z]+|web:[a-zA-Z0-9._:%-]+)$/;
    const MEMBER_DID_RE = /^did:(key:z6Mk[1-9A-HJ-NP-Za-km-z]+|web:[a-zA-Z0-9._:%-]+)$/;
    const VALID_VISIBILITY = new Set(['public', 'service-readable', 'private']);

    // ── 1. Account Schema & Static Help ───────────────────────────────────────

    window.CList.schemas['Group'] = {
        type: 'Group',
        instanceFromKey: true, // kvstore key (`groupDid`) becomes `accountData.instance`
        kvKey: {
            label: 'Group DID',
            placeholder: 'did:key:z6Mk… or did:web:example.org:groups:name',
        },
        fields: [
            {
                key: 'title',
                label: 'Group name',
                editable: true,
                inputType: 'text',
                placeholder: 'Working Group on Open Learning',
                default: '',
            },
            {
                key: 'permissions',
                label: 'Permissions',
                editable: true,
                inputType: 'text',
                placeholder: 'edw',
                default: 'ed',
            },
            {
                key: 'id',
                label: 'Member DID',
                editable: false,
                inputType: 'text',
                placeholder: 'did:key:z6Mk…',
                default: '',
            },
            // Hidden cryptographic & protocol fields (round-trip safely across edits)
            { key: 'visibility',        label: 'Visibility',         editable: false, inputType: 'hidden', default: 'private' },
            { key: 'manifestUrl',       label: 'Manifest URL',       editable: false, inputType: 'hidden', default: '' },
            { key: 'memberPrivateKey',  label: 'Member private key', editable: false, inputType: 'hidden', default: '' },
            { key: 'encryptionKey',     label: 'Encryption key',     editable: false, inputType: 'hidden', default: '' },
            { key: 'proofChain',        label: 'Proof chain',        editable: false, inputType: 'hidden', default: '[]' },
            { key: 'acceptance',        label: 'Acceptance receipt', editable: false, inputType: 'hidden', default: '{}' },
            { key: 'stewardPrivateKey', label: 'Steward key',        editable: false, inputType: 'hidden', default: '' },
            { key: 'stewardProofChain', label: 'Steward chain',      editable: false, inputType: 'hidden', default: '[]' },
            { key: 'keyBundles',        label: 'E2EE key bundles',   editable: false, inputType: 'hidden', default: '{}' },
        ],
        accountHelp: {
            onboarding: {
                create: {
                    label: 'Create or receive an invite',
                    text: 'CList groups are decentralized—no central group server is required. You can either create a new group directly in your browser or open an invitation link (#invite=…) or direct DID invitation sent by a group steward.',
                    steps: [
                        { text: 'To start a new group, choose Create new group, enter a display name, and select visibility (private, service-readable, or public).' },
                        { text: 'To join an existing group, paste an invite link or invitation payload into Accept invitation.' },
                    ],
                },
                connect: {
                    label: 'Consent and local key storage',
                    text: 'By default, CList generates a dedicated shared did:key identity and signs a countersigned acceptance receipt stored in your encrypted KVStore. If you choose your personal did:web identity, CList signs with your existing _did_identity_key without copying it into the group record.',
                },
            },
            fields: [
                { label: 'Group DID', text: 'The persistent decentralized identifier (did:key or did:web) granted access in PWS, Collab, or Discussions.' },
                { label: 'Group name', text: 'Your local display label for this group (up to 100 characters).' },
                { label: 'Permissions', text: 'CList capability flags enabled for this group (e.g., e for Collab editors, d for Discussions, w for PWS).' },
                { label: 'Member DID', text: 'The identity you present to this group—either a dedicated shared did:key or your personal did:web.' },
            ],
            create: [
                { label: 'Active consent', text: 'Receiving an invitation does not make you a member until you explicitly accept and sign an acceptance receipt.' },
            ],
            edit: [
                { label: 'Leaving a group', text: 'Use Leave group below to notify active sessions/roster inboxes and delete this group account record. Your primary _did_identity_key is never deleted.' },
            ],
        },
    };

    // ── 2. Schema Form Hooks (Validation & Edit Controls) ─────────────────────

    window.CList.accountHooks['Group'] = {
        /**
         * Pure validation/normalization hook (no DOM reads, no UI side effects).
         * Called by saveAccount() on a detached snapshot before encryption.
         */
        prepareSave(data) {
            const next = { ...data };
            const groupDid = String(next.instance || next.key || '').trim();
            if (!GROUP_DID_RE.test(groupDid)) {
                throw new Error('A valid Group DID (did:key or did:web) is required.');
            }
            next.instance = groupDid;

            const title = String(next.title || '').trim();
            if (!title) {
                throw new Error('Group name is required.');
            }
            if (title.length > 100) {
                throw new Error('Group name must be 100 characters or fewer.');
            }
            next.title = title;

            const memberDid = String(next.id || '').trim();
            if (memberDid && !MEMBER_DID_RE.test(memberDid)) {
                throw new Error('Member DID must be a valid did:key or did:web identifier.');
            }
            next.id = memberDid;

            const visibility = String(next.visibility || 'private').trim();
            if (!VALID_VISIBILITY.has(visibility)) {
                throw new Error('Group visibility must be public, service-readable, or private.');
            }
            next.visibility = visibility;

            const permissions = String(next.permissions || 'ed').trim().toLowerCase();
            next.permissions = permissions || 'ed';

            return next;
        },

        /**
         * Adds group-specific status & unilateral departure controls in edit mode.
         * Scoped strictly to context.root.
         */
        decorateForm(context) {
            if (!context || context.mode !== 'edit' || !context.root) return;

            const data = context.data || {};
            const panel = document.createElement('div');
            panel.className = 'list-tip';

            const summary = document.createElement('p');
            const isSteward = Boolean(data.stewardPrivateKey || (data.stewardProofChain && data.stewardProofChain !== '[]'));
            const roleLabel = isSteward ? 'Steward & Member' : 'Member';
            const visLabel = data.visibility || 'private';
            summary.textContent = `Role: ${roleLabel} • Visibility: ${visLabel}`;
            panel.appendChild(summary);

            if (data.manifestUrl) {
                const manifestInfo = document.createElement('p');
                manifestInfo.className = 'caption';
                manifestInfo.textContent = `Manifest: ${data.manifestUrl}`;
                panel.appendChild(manifestInfo);
            }

            const status = document.createElement('p');
            status.className = 'feed-status-message';
            status.hidden = true;
            panel.appendChild(status);

            const actions = document.createElement('div');

            // Copy Group DID helper button
            const copyDidBtn = document.createElement('button');
            copyDidBtn.type = 'button';
            copyDidBtn.className = 'btn-small btn-secondary';
            copyDidBtn.textContent = 'Copy Group DID';
            copyDidBtn.onclick = async () => {
                try {
                    await navigator.clipboard.writeText(data.instance || '');
                    status.hidden = false;
                    status.className = 'feed-status-message';
                    status.textContent = 'Group DID copied to clipboard.';
                } catch (err) {
                    console.error('[Group] Clipboard copy failed:', err);
                    status.hidden = false;
                    status.className = 'error-message';
                    status.textContent = 'Could not copy Group DID to clipboard.';
                }
            };
            actions.appendChild(copyDidBtn);

            // Unilateral departure (Principle G2)
            const leaveBtn = document.createElement('button');
            leaveBtn.type = 'button';
            leaveBtn.className = 'btn-small btn-secondary';
            leaveBtn.textContent = 'Leave group';
            leaveBtn.onclick = async () => {
                // Inline confirmation (never window.confirm)
if (leaveBtn.dataset.armed !== '1') {
leaveBtn.dataset.armed = '1';
leaveBtn.textContent = 'Confirm leave group';
status.hidden = false;
status.className = 'feed-status-message';
status.textContent = 'Click again to notify the group and delete this local group account record.';
return;
}
leaveBtn.disabled = true;
try {
if (typeof window.CList.groups?.leaveGroup === 'function') {
await window.CList.groups.leaveGroup(data);
}
if (typeof context.deleteAccount === 'function') {
await context.deleteAccount();
}
} catch (err) {
console.error('[Group] Leave group failed:', err);
leaveBtn.disabled = false;
leaveBtn.dataset.armed = '0';
leaveBtn.textContent = 'Leave group';
status.hidden = false;
status.className = 'error-message';
status.textContent = 'Could not complete group departure: ' + err.message;
}
};
actions.appendChild(leaveBtn);
panel.appendChild(actions);
context.root.appendChild(panel);
},
};
// ── 3. Custom Add-Account Flow Factory ────────────────────────────────────
window.CList.accountFlows['Group'] = function createGroupAccountFlow(context) {
let mode = 'choose'; // 'choose' | 'create' | 'join'
let busy = false;
function renderError(container, message) {
const box = container.querySelector('[data-group-feedback]');
if (!box) return;
box.hidden = !message;
box.className = 'error-message';
box.textContent = message || '';
}
function renderChoose(container) {
container.innerHTML = '';
const intro = document.createElement('p');
intro.className = 'list-tip';
intro.textContent = 'Create a new decentralized group or accept an invitation from a group steward.';
container.appendChild(intro);
const createBtn = document.createElement('button');
createBtn.type = 'button';
createBtn.className = 'btn';
createBtn.textContent = 'Create new group';
createBtn.onclick = () => { mode = 'create'; open(); };
const joinBtn = document.createElement('button');
joinBtn.type = 'button';
joinBtn.className = 'btn btn-secondary';
joinBtn.textContent = 'Accept invitation';
joinBtn.onclick = () => { mode = 'join'; open(); };
const backBtn = document.createElement('button');
backBtn.type = 'button';
backBtn.className = 'btn-small btn-secondary';
backBtn.textContent = '← Back';
backBtn.onclick = () => context.back();
container.append(createBtn, joinBtn, backBtn);
}
function renderCreate(container) {
container.innerHTML = '';
const feedback = document.createElement('div');
feedback.setAttribute('data-group-feedback', '1');
feedback.setAttribute('role', 'status');
feedback.hidden = true;
const nameLabel = document.createElement('label');
nameLabel.textContent = 'Group name';
const nameInput = document.createElement('input');
nameInput.type = 'text';
nameInput.className = 'input-field';
nameInput.placeholder = 'Working Group on Open Learning';
nameInput.maxLength = 100;
const visLabel = document.createElement('label');
visLabel.textContent = 'Visibility';
const visSelect = document.createElement('select');
visSelect.className = 'input-field';
for (const [val, label] of [
['private', 'Private (proof bundle only, no public roster)'],
['service-readable', 'Service-readable (authorized services can fetch roster)'],
['public', 'Public (anyone with roster URL can read roster)'],
]) {
const opt = document.createElement('option');
opt.value = val;
opt.textContent = label;
visSelect.appendChild(opt);
}
const submitBtn = document.createElement('button');
submitBtn.type = 'button';
submitBtn.className = 'btn';
submitBtn.textContent = 'Create group';
const cancelBtn = document.createElement('button');
cancelBtn.type = 'button';
cancelBtn.className = 'btn-small btn-secondary';
cancelBtn.textContent = 'Cancel';
cancelBtn.onclick = () => { if (!busy) { mode = 'choose'; open(); } };
submitBtn.onclick = async () => {
if (busy) return;
const title = nameInput.value.trim();
const visibility = visSelect.value;
if (!title) {
renderError(container, 'Please enter a group name.');
return;
}
busy = true;
submitBtn.disabled = true;
renderError(container, '');
try {
if (typeof window.CList.groups?.createGroup !== 'function') {
throw new Error('Group cryptography runtime (groups.js) is not loaded yet.');
}
const accountData = await window.CList.groups.createGroup({ title, visibility });
if (typeof context.saveAccount === 'function') {
await context.saveAccount(accountData.instance, accountData);
}
await context.reloadAccounts();
context.finish();
} catch (err) {
console.error('[Group] Create group failed:', err);
busy = false;
submitBtn.disabled = false;
renderError(container, err.message || 'Could not create group.');
}
};
container.append(feedback, nameLabel, nameInput, visLabel, visSelect, submitBtn, cancelBtn);
}
function renderJoin(container) {
container.innerHTML = '';
const feedback = document.createElement('div');
feedback.setAttribute('data-group-feedback', '1');
feedback.setAttribute('role', 'status');
feedback.hidden = true;
const inviteLabel = document.createElement('label');
inviteLabel.textContent = 'Invitation link or payload';
const inviteInput = document.createElement('textarea');
inviteInput.className = 'input-field';
inviteInput.rows = 4;
inviteInput.placeholder = 'Paste #invite=… URL or invitation JSON payload';
const idLabel = document.createElement('label');
idLabel.textContent = 'Member identity';
const idSelect = document.createElement('select');
idSelect.className = 'input-field';
const optDedicated = document.createElement('option');
optDedicated.value = 'dedicated-did-key';
optDedicated.textContent = 'Dedicated group identity (recommended — unlinkable did:key)';
idSelect.appendChild(optDedicated);
const optDidWeb = document.createElement('option');
optDidWeb.value = 'personal-did-web';
optDidWeb.textContent = 'Personal CList did:web identity (uses _did_identity_key)';
idSelect.appendChild(optDidWeb);
const inspectBtn = document.createElement('button');
inspectBtn.type = 'button';
inspectBtn.className = 'btn';
inspectBtn.textContent = 'Accept & join group';
const cancelBtn = document.createElement('button');
cancelBtn.type = 'button';
cancelBtn.className = 'btn-small btn-secondary';
cancelBtn.textContent = 'Cancel';
cancelBtn.onclick = () => { if (!busy) { mode = 'choose'; open(); } };
inspectBtn.onclick = async () => {
if (busy) return;
const rawInvite = inviteInput.value.trim();
if (!rawInvite) {
renderError(container, 'Please paste an invitation link or payload.');
return;
}
busy = true;
inspectBtn.disabled = true;
renderError(container, '');
try {
if (typeof window.CList.groups?.acceptInvitation !== 'function') {
throw new Error('Group cryptography runtime (groups.js) is not loaded yet.');
}
// Note: Principle 7 — remote manifestUrl is only contacted here after explicit user click
const accountData = await window.CList.groups.acceptInvitation({
rawInvite,
identityMode: idSelect.value,
});
if (typeof context.saveAccount === 'function') {
await context.saveAccount(accountData.instance, accountData);
}
await context.reloadAccounts();
context.finish();
} catch (err) {
console.error('[Group] Accept invitation failed:', err);
busy = false;
inspectBtn.disabled = false;
renderError(container, err.message || 'Could not accept group invitation.');
}
};
container.append(feedback, inviteLabel, inviteInput, idLabel, idSelect, inspectBtn, cancelBtn);
}
function open() {
const container = context.container;
if (!container) return;
if (mode === 'create') renderCreate(container);
else if (mode === 'join') renderJoin(container);
else renderChoose(container);
}
return { open };
};
})();

