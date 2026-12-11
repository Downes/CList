const {scriptPath}=require('./helpers/script-paths.cjs');
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const { menuShellDocument } = require('./helpers/menu-shell-dom.cjs'); const document = menuShellDocument();
const context = vm.createContext({ document, structuredClone, URL, console: { error() {} }, window: { CList: { state: {}, config: {} }, addEventListener() {} } });
for (const name of ['service-catalog', 'service-preferences-state','service-preferences-workflow','account-state', 'ui', 'oauth_account_workflow', 'oauth_account', 'oauth_account_view', 'oauth-client', 'account-setup', 'account-setup-view', 'account-registration-setup', 'annotate_setup_workflow', 'annotate_setup', 'annotate_setup_view', 'annotate_account']) vm.runInContext(fs.readFileSync(scriptPath(name + '.js'), 'utf8'), context);
context.buildDialogModal = context.window.CList.ui.buildDialogModal;
for (const name of ['oauth-account', 'annotate-setup']) vm.runInContext(fs.readFileSync('tests/helpers/' + name + '-fixture.js', 'utf8'), context);
let checks = 0;
for (const [name, run] of vm.runInContext('annotateSetupCases', context)) test(name, { timeout: 2000 }, () => run((condition, message) => { assert.ok(condition, message); checks++; }));
test.after(() => console.log('Annotate setup fixture assertions:', checks));
test('disable during setup health expires the original panel before registration',async()=>{
 const f=context.annotateSetupFixture(),gate=context.annotateSetupGate();f.title();f.behavior.health=()=>gate.promise;
 const pending=f.connect();await context.oauthAccountFlush();
 vm.runInContext("publishServicePreferencePolicy(setServiceTypeEnabled(createServiceTypePreferences(),'Annotate',false),()=>true)",context);
 vm.runInContext('publishServicePreferencePolicy(createServiceTypePreferences(),()=>true)',context);
 gate.resolve({ok:true});await pending;assert.equal(f.posts().length,0);assert.equal(f.account.writes.length,0);f.dispose();
});
