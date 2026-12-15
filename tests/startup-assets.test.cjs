const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');

test('visible tool buttons cannot call missing handlers before startup bindings arrive',()=>{
    const html=fs.readFileSync('index.html','utf8');
    for(const id of ['openLeftButton','openFindButton','load-button','save-button','editor-indicator']) {
        const tag=html.match(new RegExp('<button[^>]*id="'+id+'"[^>]*>'))?.[0];
        assert.match(tag,/disabled data-startup-disabled/);
        assert.doesNotMatch(tag,/display\s*:\s*none|\bhidden\b/);
    }
});

test('initial Read content requires no feature registration and reserves actual banner dimensions',()=>{
    const html=fs.readFileSync('index.html','utf8');
    const welcome=html.match(/<article id="startup-read-content"[\s\S]*?<\/article>/)?.[0];
    assert.ok(welcome);assert.ok(html.indexOf(welcome)<html.indexOf('id="app-feature-scripts"'));
    assert.match(welcome,/aria-labelledby="startup-read-title"/);
    assert.match(welcome,/id="startup-read-title"[^>]*>Welcome to CList/);
    assert.ok(!/<script|onclick=/.test(welcome));
    const image=welcome.match(/<img[^>]+>/)[0],png=fs.readFileSync('images/PTTP.png');
    assert.equal(Number(image.match(/width="(\d+)"/)[1]),png.readUInt32BE(16));
    assert.equal(Number(image.match(/height="(\d+)"/)[1]),png.readUInt32BE(20));
    assert.match(image,/height:auto/);assert.match(image,/decoding="async"/);
    assert.match(welcome,/href="about.html"/);
});

test('TinyMCE and Google Identity are absent from eager script tags', () => {
    const html = fs.readFileSync('index.html', 'utf8');
    const scripts = html.match(/<script[^>]*src="[^"]+"[^>]*>/g);
    assert.ok(!scripts.some(tag => tag.includes('www.downes.ca/assets/tinymce') || tag.includes('accounts.google.com/gsi/client') || tag.includes('cdn.jsdelivr.net/npm/peerjs@')));
    const features=JSON.parse(html.match(/id="app-feature-scripts" type="application\/json">([\s\S]*?)<\/script>/)[1]);
    assert.ok(features.flatMap(group=>group.scripts).findIndex(url=>url.startsWith('js/core/external-libraries.js')) < features.flatMap(group=>group.scripts).findIndex(url=>url.startsWith('js/services/blogger/blogger.js')));
});

test('startup uses the bundled icon stylesheet and a valid local WOFF2 asset', () => {
    const html = fs.readFileSync('index.html', 'utf8');
    assert.ok(!/https:\/\/fonts\.(googleapis|gstatic)\.com/.test(html));
    const styles=JSON.parse(html.match(/id="app-feature-styles"[^>]*>([\s\S]*?)<\/script>/)[1]);
    assert.ok(styles.some(url=>url.startsWith('css/material-icons.css?')));
    const css = fs.readFileSync('css/material-icons.css', 'utf8');
    const asset = css.match(/url\('\.\.\/([^']+\.woff2)'\)/)[1];
    const font = fs.readFileSync(asset);
    assert.equal(font.toString('ascii', 0, 4), 'wOF2');
    assert.equal(font.readUInt32BE(8), font.length);
    assert.match(fs.readFileSync('assets/fonts/material-icons/LICENSE.txt', 'utf8'), /Apache License/);
});
