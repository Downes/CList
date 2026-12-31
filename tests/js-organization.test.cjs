const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const moves = JSON.parse(read('docs/ai/js-file-moves.json'));
const before = JSON.parse(read('tests/fixtures/loading-policy-before-directories.json'));
const manifest = JSON.parse(read('index.html').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
const movedUrl = url => {
    const query = url.indexOf('?');
    const file = query < 0 ? url : url.slice(0, query);
    assert.ok(moves[file], 'mapped original script: ' + file);
    return moves[file] + (query < 0 ? '' : url.slice(query));
};
function ownedScripts(directory = 'js') {
    return fs.readdirSync(path.join(root, directory), {withFileTypes: true}).flatMap(entry => {
        if (entry.name === 'vendor') return [];
        const file = directory + '/' + entry.name;
        return entry.isDirectory() ? ownedScripts(file) : entry.name.endsWith('.js') ? [file] : [];
    });
}
function localTarget(owner, url) {
    const file = url.split(/[?#]/)[0];
    return file.startsWith('/') ? path.join(root, file.slice(1)) : path.resolve(root, path.dirname(owner), file);
}

test('410 moved scripts retain their filenames; shared session-source is explicitly additive', () => {
    const entries = Object.entries(moves);
    assert.equal(entries.length, 410);
    assert.equal(new Set(entries.map(([, file]) => file)).size, 410);
    for (const [original, destination] of entries) {
        assert.equal(path.posix.basename(original), path.posix.basename(destination), original);
        assert.ok(destination.startsWith('js/') && !destination.includes('..'), destination);
        assert.ok(fs.statSync(path.join(root, destination)).isFile(), destination);
        assert.ok(!fs.existsSync(path.join(root, original)), 'retired flat path: ' + original);
    }
    assert.deepEqual(ownedScripts().sort(), [...entries.map(([, file]) => file),'js/core/session-source.js','js/accounts/service-tokens.js','js/core/script-loading.js','js/core/core-loading.js','js/core/core-loading-view.js','js/editors/shared/collaborative-part-selection.js','js/editors/shared/latex-project-contract.js','js/editors/shared/latex-project-yjs.js','js/editors/shared/keyed-part-list.js','js/editors/shared/latex-project-operations.js','js/editors/shared/latex-project-controller.js','js/editors/shared/latex-project-view.js','js/services/orcid/orcid_association_workflow.js','js/services/orcid/orcid_profile.js','js/services/orcid/orcid_association_view.js','js/services/orcid/orcid_association.js','js/services/orcid/orcid_account.js','js/services/orcid/orcid_openid.js','js/services/orcid/orcid_callback.js','js/services/proxyp/proxyp_account.js','js/editors/survey/survey-view.js','js/editors/survey/survey.js','js/services/survey/survey-account.js','js/services/survey/survey-form.js','js/services/survey/survey-formats.js','js/services/survey/survey-io.js','js/services/survey/survey-read.js','js/services/pws/pws_save.js','js/services/pws/pws_owned_document.js','js/services/pws/pws_identity.js','js/services/pws/pws_account.js','js/services/pws/pws_account_view.js','js/services/pws/pws_transport.js','js/services/pws/pws_setup.js','js/services/pws/pws_publication.js','js/services/pws/pws_private_storage.js','js/services/pws/pws_delegation.js','js/services/pws/pws_grants.js','js/services/pws/pws_encrypted_document.js','js/files/document-copy.js','js/services/pws/pws_document_library.js','js/services/pws/pws_document_library_view.js','js/administration/admin-hosts-workflow.js','js/administration/admin-hosts-view.js','js/administration/admin-hosts.js'].sort());
    assert.deepEqual(fs.readdirSync(path.join(root, 'js')).filter(file => file.endsWith('.js')), []);
});

test('directory policy preserves approved startup splits and FS30 reader prerequisites', () => {
    // Immutable pre-move policy snapshot deliberately keeps the original flat paths.
    const pathsOnly = groups => groups.map(group => ({...group, scripts: group.scripts.map(url => url.split('?')[0])}));
    const expected=before.map(group=>({...group,scripts:group.scripts.map(movedUrl)}));
    const authIndex=expected.findIndex(group=>group.id==='auth-onboarding'),auth=expected[authIndex];
    assert.equal(auth.scripts.length,9);
    expected.splice(authIndex,1,
        {id:'auth-form',requires:[],scripts:[]},
        {id:'auth-credentials',onDemand:true,requires:['auth-form','storage-account-data'],scripts:auth.scripts.slice(3,6)},
        {id:'auth-post-login',onDemand:true,requires:['account-management'],scripts:auth.scripts.slice(6)},
        {id:'auth-onboarding',onDemand:true,requires:['auth-form','auth-credentials','auth-post-login'],scripts:[]});
    // FS30 keeps shared references but defers the editor framework from reader menus.
    expected.find(group=>group.id==='reader-menus').requires=['references'];
    const formats=expected.find(group=>group.id==='collections').scripts.shift();
    assert.ok(formats.startsWith('js/collections/collection-formats.js'));
    expected.find(group=>group.id==='local-pages-files').scripts.unshift(formats);
    // FS41 keeps only catalog/storage early; deferred tools retain their relative order.
    const storageIndex=expected.findIndex(group=>group.id==='storage-account-data');
    const [storage]=expected.splice(storageIndex,1);expected.splice(1,0,storage);
    for(const id of ['external-libraries','account-transfer','references'])delete expected.find(group=>group.id===id).foundation;
    expected.find(group=>group.id==='mastodon-core').requires.push('navigation','translation-entry');
    expected.find(group=>group.id==='bluesky').requires.push('navigation','translation-entry');
    const early=[];for(const id of ['annotation-shared','annotation-context','navigation','translation-entry']){
        const at=expected.findIndex(group=>group.id===id);early.push(expected.splice(at,1)[0]);
    }
    expected.splice(expected.findIndex(group=>group.id==='mastodon-core'),0,...early);
    expected.splice(expected.findIndex(group=>group.id==='migration'),0,{id:'orcid-account',accountType:'ORCID',requires:['storage-account-data'],scripts:['js/services/orcid/orcid_account.js']},{id:'orcid-openid',onDemand:true,requires:['orcid-account'],scripts:['js/services/orcid/orcid_openid.js']},{id:'orcid',onDemand:true,requires:['identity','orcid-account'],scripts:['js/services/orcid/orcid_association_workflow.js','js/services/orcid/orcid_profile.js','js/services/orcid/orcid_association_view.js','js/services/orcid/orcid_association.js']});
    expected.splice(expected.findIndex(group=>group.id==='personal-options'),0,{id:'proxyp-account',accountType:'Proxyp',requires:[],scripts:['js/services/proxyp/proxyp_account.js']});
    expected.splice(expected.findIndex(group=>group.id==='orcid'),0,{id:'pws-account',accountType:'PWS',requires:['storage-account-data'],scripts:['js/services/pws/pws_account_view.js','js/services/pws/pws_account.js','js/services/pws/pws_save.js']},{id:'pws-setup',onDemand:true,requires:['pws-account'],scripts:['js/services/pws/pws_identity.js','js/services/pws/pws_transport.js','js/services/pws/pws_setup.js']},{id:'pws-publication',onDemand:true,requires:['pws-setup'],scripts:['js/services/pws/pws_publication.js']},{id:'pws-private-storage',onDemand:true,requires:['pws-setup'],scripts:['js/services/pws/pws_private_storage.js']},{id:'pws-delegation',onDemand:true,requires:['pws-private-storage'],scripts:['js/services/pws/pws_delegation.js','js/services/pws/pws_grants.js']},{id:'document-copy',onDemand:true,requires:[],scripts:['js/files/document-copy.js']},{id:'pws-encrypted-document',onDemand:true,requires:['pws-delegation','document-copy'],scripts:['js/services/pws/pws_encrypted_document.js','js/services/pws/pws_owned_document.js']});
    // Upstream Survey editor is an approved on-demand group.
    expected.splice(expected.findIndex(group=>group.id==='find-framework'),0,{id:'pws-document-library',onDemand:true,requires:['pws-encrypted-document','reader-menus'],scripts:['js/services/pws/pws_document_library.js','js/services/pws/pws_document_library_view.js']});
    expected.splice(expected.findIndex(group=>group.id==='tags'),0,{id:'survey',onDemand:true,requires:['editor-framework'],scripts:['js/services/survey/survey-account.js','js/services/survey/survey-io.js','js/services/survey/survey-form.js','js/services/survey/survey-formats.js','js/editors/survey/survey-view.js','js/editors/survey/survey.js','js/services/survey/survey-read.js']});
    expected.find(group=>group.id==='chat').requires.push('document-copy');
    // Host agreements (draft stage 4 H3) add the Admin "Hosts" section to the Admin group.
    expected.find(group=>group.id==='admin-settings').scripts.push('js/administration/admin-hosts-workflow.js','js/administration/admin-hosts-view.js','js/administration/admin-hosts.js');
    assert.deepEqual(pathsOnly(manifest), pathsOnly(expected));
    const context = vm.createContext({});
    vm.runInContext(read('js/core/feature-plan.js'), context);
    const plan = context.createFeaturePlan(manifest);
    assert.equal(plan.scripts.length, 418);
    assert.equal(plan.foundation.scripts.length, 8);
    assert.equal(plan.forAccountTypes([]).scripts.length, 165);
    assert.equal(plan.forAccountTypes(null).scripts.length, 257);
    const demand = manifest.filter(group => group.onDemand);
    assert.equal(demand.length, 33);
    assert.equal(demand.reduce((sum, group) => sum + group.scripts.length, 0), 161);
});

test('main and standalone HTML entry pages reference existing local scripts', () => {
    let count = 0;
    for (const file of fs.readdirSync(root).filter(file => file.endsWith('.html'))) {
        for (const [, url] of read(file).matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)) {
            if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(url)) continue;
            assert.ok(fs.existsSync(localTarget(file, url)), file + ': ' + url);
            count++;
        }
    }
    assert.ok(count >= 27, 'main shell, callback, redirect and Chat pop-out references inspected');
});

test('moved source imports and JSDoc references resolve from their new file locations', () => {
    let imports = 0, references = 0;
    for (const file of ownedScripts()) {
        const source = read(file);
        for (const [, url] of source.matchAll(/\bimport\(\s*["']([^"']+)["']\s*\)/g)) {
            if (!url.startsWith('.')) continue;
            assert.ok(fs.existsSync(localTarget(file, url)), file + ': import ' + url);
            imports++;
        }
        for (const [, url] of source.matchAll(/<reference\s+path=["']([^"']+)["']/g)) {
            assert.ok(fs.existsSync(localTarget(file, url)), file + ': reference ' + url);
            references++;
        }
    }
    assert.equal(imports, 7, 'Collab/LaTeX project integration, Slides reader, Slides mount and recovery imports');
    assert.ok(references > 0, 'shared JSDoc references inspected');
});

test('classic inline scripts in browser fixtures remain syntactically valid after path updates', () => {
    let scripts = 0;
    for (const name of fs.readdirSync(path.join(root, 'tests')).filter(name => name.endsWith('.html'))) {
        const file = 'tests/' + name;
        for (const match of read(file).matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
            const [, attributes, body] = match;
            if (/\bsrc\s*=/i.test(attributes)) continue;
            const type = attributes.match(/\btype\s*=\s*["']([^"']*)["']/i)?.[1]?.toLowerCase();
            if (type && !['text/javascript', 'application/javascript'].includes(type)) continue;
            const line = read(file).slice(0, match.index).split('\n').length;
            assert.doesNotThrow(() => new vm.Script(body, {filename: file + ':' + line}), file + ':' + line);
            scripts++;
        }
    }
    assert.ok(scripts > 100, 'all browser fixture inline classic scripts inspected');
});
