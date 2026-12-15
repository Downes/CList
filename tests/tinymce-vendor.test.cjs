const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const root='assets/vendor/tinymce/7.4.1/';
test('vendored distribution retains all verified upstream file bytes and license/source',()=>{
 const hashes=JSON.parse(fs.readFileSync('assets/vendor/tinymce/SHA256SUMS.json','utf8'));assert.equal(Object.keys(hashes).length,214);
 for(const [path,expected]of Object.entries(hashes))assert.equal(crypto.createHash('sha256').update(fs.readFileSync(root+path)).digest('hex'),expected,path);
 assert.equal(JSON.parse(fs.readFileSync(root+'package.json','utf8')).version,'7.4.1');
 for(const path of ['license.md','tinymce.js','tinymce.min.js','themes/silver/theme.min.js','models/dom/model.min.js','icons/default/icons.min.js',
 'plugins/link/plugin.min.js','plugins/image/plugin.min.js','plugins/code/plugin.min.js','plugins/lists/plugin.min.js',
 'skins/ui/oxide/skin.min.css','skins/ui/oxide-dark/skin.min.css','skins/content/default/content.min.css'])assert.ok(fs.existsSync(root+path),path);
});
test('shared loader uses application-relative pinned assets and desktop build includes vendor tree',()=>{
 const source=fs.readFileSync('js/core/external-libraries.js','utf8');assert.ok(source.includes("assets/vendor/tinymce/7.4.1/"));assert.ok(!source.includes('www.downes.ca/assets/tinymce'));
 for(const file of ['build-windows.ps1','build-macos.sh','build-linux.sh'])assert.match(fs.readFileSync(file,'utf8'),/--add-data ["']assets[;:]assets["']/);
});

test('Markdown vendor is pinned with retained license and exact hashes',()=>{
 const root='assets/vendor/marked/15.0.12/',hashes=JSON.parse(fs.readFileSync('assets/vendor/marked/SHA256SUMS.json','utf8'));
 for(const [path,expected]of Object.entries(hashes))assert.equal(crypto.createHash('sha256').update(fs.readFileSync(root+path)).digest('hex'),expected,path);
 assert.match(fs.readFileSync(root+'LICENSE.md','utf8'),/MIT/);
 assert.ok(fs.statSync(root+'marked.min.js').size<40000);
});
