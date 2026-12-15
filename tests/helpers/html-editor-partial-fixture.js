// Real mount-readiness controller, synthetic session/loader. No storage or writes.
async function htmlEditorPartialCases(check) {
 const original=window.CList, oldRegistered=window.isRegistered, oldCookie=window.getSiteSpecificCookie;
 let registered=false, token=null, allowed=true;const calls=[];
 window.CList={config:{flaskSiteUrl:'https://test.invalid'},keys:{ACCESS_TOKEN:'test-token'},startup:{
  phase:()=> 'guest-ready',ensureGroups:async(groups,current,options)=>{calls.push({groups,options});return current();}}};
 window.isRegistered=()=>registered;window.getSiteSpecificCookie=()=>token;
 const current=()=>allowed;
 try {
  check(await prepareEditorMount('texteditor',null,current)===true,'guest Text preparation accepted');
  check(JSON.stringify(calls.at(-1))===JSON.stringify({groups:['editor-framework','tags'],options:{partial:true}}),'Text uses framework and tags only');
  check(await prepareEditorMount('tinymce',null,current)===true,'guest HTML preparation accepted');
  check(JSON.stringify(calls.at(-1))===JSON.stringify({groups:['html-editor','tags'],options:{partial:true}}),'HTML uses implementation and tags only');
  allowed=false;check(await prepareEditorMount('texteditor',null,current)===false,'caller ownership reaches shared loader');allowed=true;
  registered=true;await prepareEditorMount('tinymce',null,current);check(calls.at(-1).groups===null,'signed-in retains full runtime');registered=false;
  token='retained';await prepareEditorMount('tinymce',null,current);check(calls.at(-1).groups===null,'retained credentials retain full runtime');token=null;
  await prepareEditorMount('tinymce',{key:'account'},current);check(calls.at(-1).groups===null,'account-backed request retains full runtime');
  await prepareEditorMount('slides',null,current);check(calls.at(-1).groups===null,'other editor retains full runtime');
 } finally {window.CList=original;window.isRegistered=oldRegistered;window.getSiteSpecificCookie=oldCookie;}
}
