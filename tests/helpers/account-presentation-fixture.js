// Actual session view with tool renderers absent/present; no service or storage I/O.
const accountPresentationCases=[
 ['saved account view works before reader and publishing registration',async check=>{
  const C=window.CList,view=C.ui.sessionLifecycle;
  const saved={accounts:C.accounts,read:globalThis.populateReadAccountList,post:globalThis.populatePostOptions,visibility:globalThis.updateUIVisibility};
  const first=[{key:'first'}],latest=[{key:'latest'}],calls=[];
  try{
   globalThis.populateReadAccountList=undefined;globalThis.populatePostOptions=undefined;
   globalThis.updateUIVisibility=()=>calls.push('visibility');
   view.accounts(first);check(C.accounts===first,'Account registry installed before independent views');
   check(calls.join(',')==='visibility','Essential visibility updated without tool renderers');
   globalThis.populateReadAccountList=rows=>calls.push('read:'+rows[0].key);
   view.refreshAccountControls(first);check(calls.includes('read:first'),'Available reader view can be refreshed independently');
   check(C.accounts===first,'Refreshing tool views does not replace account registry');
   globalThis.populatePostOptions=rows=>calls.push('post:'+rows[0].key);
   view.accounts(latest);check(C.accounts===latest,'New account registry adopted');
   check(calls.slice(-3).join(',')==='read:latest,post:latest,visibility','Both available tool views receive latest accounts');
  }finally{
   C.accounts=saved.accounts;globalThis.populateReadAccountList=saved.read;
   globalThis.populatePostOptions=saved.post;globalThis.updateUIVisibility=saved.visibility;
  }
 }]
];
