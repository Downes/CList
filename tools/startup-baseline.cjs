// Read-only source/dependency inventory; no browser timing or application startup.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=file=>fs.readFileSync(path.join(root,file),'utf8');
const html=read('index.html'),active=html.replace(/<!--[\s\S]*?-->/g,'');
const attrs=tag=>Object.fromEntries([...tag.matchAll(/([\w-]+)=["']([^"']*)["']/g)].map(m=>[m[1],m[2]]));
const local=url=>{const file=url.split(/[?#]/)[0];if(/^[a-z]+:/i.test(file)||file.startsWith('//'))return null;const full=path.resolve(root,file);if(!full.startsWith(root+path.sep))throw Error('Path outside checkout');return full;};
const resource=url=>{const full=local(url);return{url,rawBytes:full&&fs.existsSync(full)?fs.statSync(full).size:null}};
const scripts=[...active.matchAll(/<script\b[^>]*\bsrc=["'][^"']+["'][^>]*>/g)].map(m=>{const a=attrs(m[0]);return{...resource(a.src),defer:/\bdefer(?:[\s=>]|$)/.test(m[0]),async:/\basync(?:[\s=>]|$)/.test(m[0])}});
const css=[...active.matchAll(/<link\b[^>]*>/g)].map(m=>attrs(m[0])).filter(a=>a.rel==='stylesheet').map(a=>resource(a.href));
const stagedCore=JSON.parse(html.match(/id="app-core-scripts"[^>]*>([\s\S]*?)<\/script>/)?.[1]||'[]').map(resource);
const deferredStyles=JSON.parse(html.match(/id="app-feature-styles"[^>]*>([\s\S]*?)<\/script>/)?.[1]||'[]').map(resource);
const manifest=JSON.parse(html.match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
const context=vm.createContext({});vm.runInContext(read('js/core/feature-plan.js'),context);const plan=context.createFeaturePlan(manifest),guest=plan.forAccountTypes([]);
const sum=items=>items.reduce((n,item)=>n+(item.rawBytes||0),0),guestFiles=guest.scripts.map(resource);
const form=manifest.some(group=>group.id==='auth-form')?plan.resolve(['auth-form']):null;
const formEntry=form?[...new Set([...scripts.map(item=>item.url),...form.scripts])].map(resource):null;
const earlyIndex=scripts.findIndex(item=>item.url.split('?')[0]==='js/accounts/auth-panel.js');
const earlyFormFiles=earlyIndex<0?null:scripts.filter((item,index)=>index<=earlyIndex||!item.defer&&!item.async);
const report={kind:'read-only source audit; raw bytes, not network transfer/timing',
 htmlRawBytes:Buffer.byteLength(html),initial:{scripts,scriptCount:scripts.length,scriptRawBytes:sum(scripts),styles:css,styleRawBytes:sum(css)},
 stagedCore:{scriptCount:stagedCore.length,scriptRawBytes:sum(stagedCore),files:stagedCore},
 deferredStyles:{files:deferredStyles,rawBytes:sum(deferredStyles)},
 features:{groups:manifest.length,totalScripts:plan.scripts.length,foundationScripts:plan.foundation.scripts.length,guestScripts:guestFiles.length,guestRawBytes:sum(guestFiles),guestFiles},
 earlyFormPrerequisites:earlyFormFiles?{scripts:earlyFormFiles.length,scriptRawBytes:sum(earlyFormFiles),files:earlyFormFiles,notes:'Execution prerequisites through the opt-in head form, plus parser-blocking scripts. Other downloads may already be in flight.'}:null,
 guestFormEntry:formEntry?{scripts:formEntry.length,scriptRawBytes:sum(formEntry),files:formEntry}:null,
 otherInitialAssets:[resource('images/PTTP.png'),resource('assets/fonts/material-icons/MaterialIcons-Regular.woff2')],
 observations:['Pane modules precede account/session modules in initial defer order; shell paint precedes session restoration.','Head runtime-config.js/defaults.js and body startup-recovery.js are synchronous parser dependencies.','Only linked shell styles participate in initial rendering; feature styles are deferred.','Welcome Read content is inline HTML.','Source audit is not a mobile/5G profile; obtain user browser observations separately.']};
process.stdout.write(JSON.stringify(report,null,2)+'\n');
