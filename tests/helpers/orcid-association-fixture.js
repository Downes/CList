async function runOrcidStaticChecks(check){
    const uri=canonicalOrcid('0000-0002-1825-0097');check(uri==='https://orcid.org/0000-0002-1825-0097','canonical iD');
    let rejected=false;try{canonicalOrcid('0000-0002-1825-0098');}catch{rejected=true;}check(rejected,'checksum validated');
    const saved=await window.CList.accountHooks.ORCID.prepareSave({type:'ORCID',orcidId:uri,clientSecret:'old',access_token:'old'});
    check(saved.orcidId==='0000-0002-1825-0097'&&!saved.clientId&&!saved.clientSecret&&!saved.access_token,'plain iD account strips retired auth fields');
    let request;
    const record=await readOrcidPublicRecord(uri,{assertCurrent(){},fetch:async(url,options)=>{request={url,options};return {ok:true,json:async()=>({person:{name:{'given-names':{value:'Sample'}}},'activities-summary':{works:{group:[{'work-summary':[{title:{title:{value:'A {work}'}},type:'journal-article'}]}]}}})};}});
    check(request.url==='https://pub.orcid.org/v3.0/0000-0002-1825-0097/record','fixed public endpoint');
    check(request.options.credentials==='omit'&&request.options.headers.Accept==='application/json','anonymous JSON request');
    const profile=parseOrcidRecord(record);check(profile.name==='Sample'&&profile.works.length===1,'public profile parsed');
    const bib=orcidProfileExport(profile,uri,'bib');check(!bib.includes('author ='),'authors not invented');check(bib.includes('\\{work\\}'),'BibTeX braces escaped');
    check(JSON.parse(orcidProfileExport(profile,uri,'json')).name==='Sample','JSON export');
    check(orcidProfileExport(profile,uri,'md').includes(uri),'Markdown CV includes iD');
    let failed=false;try{await readOrcidPublicRecord(uri,{assertCurrent(){},fetch:async()=>({ok:false,status:503})});}catch{failed=true;}check(failed,'HTTP failure propagates');
    let called=false;try{await readOrcidPublicRecord(uri,{assertCurrent(){throw Error('expired');},fetch:async()=>{called=true;}});}catch{}check(!called,'expired session prevents request');
}
