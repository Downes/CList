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

test('all 410 owned scripts retain their filenames in the documented service/feature directories', () => {
    const entries = Object.entries(moves);
    assert.equal(entries.length, 410);
    assert.equal(new Set(entries.map(([, file]) => file)).size, 410);
    for (const [original, destination] of entries) {
        assert.equal(path.posix.basename(original), path.posix.basename(destination), original);
        assert.ok(destination.startsWith('js/') && !destination.includes('..'), destination);
        assert.ok(fs.statSync(path.join(root, destination)).isFile(), destination);
        assert.ok(!fs.existsSync(path.join(root, original)), 'retired flat path: ' + original);
    }
    assert.deepEqual(ownedScripts().sort(), entries.map(([, file]) => file).sort());
    assert.deepEqual(fs.readdirSync(path.join(root, 'js')).filter(file => file.endsWith('.js')), []);
});

test('directory organization preserves every loading group, dependency, flag, script order and version', () => {
    // Immutable pre-move policy snapshot deliberately keeps the original flat paths.
    assert.deepEqual(manifest, before.map(group => ({...group, scripts: group.scripts.map(movedUrl)})));
    const context = vm.createContext({});
    vm.runInContext(read('js/core/feature-plan.js'), context);
    const plan = context.createFeaturePlan(manifest);
    assert.equal(plan.scripts.length, 389);
    assert.equal(plan.foundation.scripts.length, 15);
    assert.equal(plan.forAccountTypes([]).scripts.length, 174);
    assert.equal(plan.forAccountTypes(null).scripts.length, 261);
    const demand = manifest.filter(group => group.onDemand);
    assert.equal(demand.length, 20);
    assert.equal(demand.reduce((sum, group) => sum + group.scripts.length, 0), 128);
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
    assert.equal(imports, 4, 'Collab, LaTeX, Slides mount and Slides recovery imports');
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
