const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
const context=vm.createContext({document:menuShellDocument(),structuredClone,URL,console:{error(){}},window:{CList:{state:{},config:{},ui:{},publishers:{},readers:{},defaults:{DISCORD_BRIDGE:'https://discord.mooc.ca'}},addEventListener(){}}});
const files=['feature-plan','feature-loader','app-startup','service-catalog','service-preferences-state','service-preferences-workflow','account-state',
    'session-lifecycle-workflow','session-lifecycle','service-preferences','service-preferences-view','ui','oauth_account_workflow','oauth_account','oauth_account_view','oauth-client',
    'discord','discord_reader','discord_setup_requests','discord_setup','discord_setup_view','discord_admin','discord_admin_view','discord_account'];
for(const name of files)vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),context,{filename:name+'.js'});
context.buildDialogModal=context.window.CList.ui.buildDialogModal;
for(const name of ['startup-foundation','service-settings','oauth-account','discord-setup','discord-enablement'])vm.runInContext(fs.readFileSync('tests/helpers/'+name+'-fixture.js','utf8'),context);
let count=0;
for(const [name,run] of vm.runInContext('discordEnablementCases',context))test(name,{timeout:3000},()=>run((condition,message)=>{assert.ok(condition,message);count++;}));
test.after(()=>console.log('Discord enablement shared assertions:',count));
