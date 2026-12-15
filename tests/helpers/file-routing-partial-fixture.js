async function fileRoutingPartialChecks(check){
 const original=window.CList,oldRegistered=window.isRegistered,oldCookie=window.getSiteSpecificCookie;
 let registered=false,token=null,allowed=true;const calls=[];
 window.CList={config:{flaskSiteUrl:'https://store.invalid'},keys:{ACCESS_TOKEN:'token'},startup:{phase:()=> 'guest-ready',ensureGroups:async(ids,current,options)=>{calls.push({ids,options});return current();}}};
 window.isRegistered=()=>registered;window.getSiteSpecificCookie=()=>token;
 const base={recognized:true,type:'text/plain',value:'Source'},current=()=>allowed;
 try{
  for(const type of ['text/plain','text/html','text/markdown']){
   check(await prepareSharedFileRouting({...base,type},current)===true,type+' accepted');
   check(JSON.stringify(calls.at(-1))===JSON.stringify({ids:['editor-framework','tags'],options:{partial:true}}),type+' scoped');
  }
  for(const extra of [{collection:{items:[]}},{explicitCollection:true},{type:'application/vnd.clist.slides+json'},
    {editor:'annotate-edit'},{recognized:false},{value:new Uint8Array([1,2])}]){
   await prepareSharedFileRouting({...base,...extra},current);check(calls.at(-1).ids===null,'specialized/unrecognized input keeps fallback');
  }
  registered=true;await prepareSharedFileRouting(base,current);check(calls.at(-1).ids===null,'signed in fallback');registered=false;
  token='retained';await prepareSharedFileRouting(base,current);check(calls.at(-1).ids===null,'retained token fallback');token=null;
  allowed=false;check(await prepareSharedFileRouting(base,current)===false,'caller guard retained');
 }finally{window.CList=original;window.isRegistered=oldRegistered;window.getSiteSpecificCookie=oldCookie;}
}
