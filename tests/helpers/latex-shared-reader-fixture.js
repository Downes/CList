async function latexSharedReaderCases({Y,createController,check}) {
 const doc=new Y.Doc(),peer=new Y.Doc(),text=doc.getText('latex-source');text.insert(0,'Original source');Y.applyUpdate(peer,Y.encodeStateAsUpdate(doc));
 let valid=true,writes=0,serial=0,compiles=0,behavior=null;const revoked=[],shown=[],model={};
 doc.on('update',()=>writes++);
 const view={current:()=>valid,bind:actions=>{model.actions=actions},source:value=>{model.source=value},freshness:value=>{model.freshness=value},busy:value=>{model.busy=value},pdf:url=>shown.push(url),error:error=>{model.error=error.message},destroy:()=>{model.destroyed=true}};
 const deps={text,current:()=>valid,compile:async source=>{compiles++;model.sent=source;if(behavior)return behavior();return{type:'application/pdf'}},url:()=> 'blob:test-'+(++serial),revoke:url=>revoked.push(url),log:()=>{}};
 const reader=createController(deps,view);
 check(model.source==='Original source','initial shared source');check(compiles===0&&writes===0,'reading never compiles or mutates');
 check(await reader.render()===true,'explicit render accepted');check(model.sent==='Original source'&&shown.length===1,'captured source becomes PDF');check(model.freshness.includes('matches'),'current PDF labelled fresh');
 peer.getText('latex-source').insert(0,'Changed ');Y.applyUpdate(doc,Y.encodeStateAsUpdate(peer));
 check(model.source==='Changed Original source','live source updated');check(model.freshness.includes('out of date')&&shown.length===1,'old PDF retained and labelled stale');
 let resolve;behavior=()=>new Promise(done=>resolve=done);const pending=reader.render();await Promise.resolve();const duplicate=reader.render();
 check(pending===duplicate&&model.busy,'double Render shares pending operation');
 peer.getText('latex-source').insert(0,'Newer ');Y.applyUpdate(doc,Y.encodeStateAsUpdate(peer));resolve({type:'application/pdf'});await pending;
 check(model.sent==='Changed Original source','pending render keeps captured source');check(model.freshness.includes('out of date'),'render finishing after edits remains stale');check(revoked.includes('blob:test-1'),'replaced PDF URL released');
 behavior=()=>{throw Error('Compile rejected')};check(await reader.render()===false,'compile rejection reported');check(model.error==='Compile rejected'&&shown.length===2,'failure preserves prior PDF');
 behavior=()=>({type:'text/html'});check(await reader.render()===false&&shown.length===2,'non-PDF output rejected');
 check(writes===2,'only received peer edits update Yjs');
 behavior=()=>new Promise(done=>resolve=done);const retired=reader.render();await Promise.resolve();reader.destroy();reader.destroy();resolve({type:'application/pdf'});await retired;
 check(model.destroyed&&revoked.includes('blob:test-2'),'destroy releases viewer and PDF');check(shown.length===2,'late completion cannot create new PDF');
 peer.getText('latex-source').insert(0,'Retired ');Y.applyUpdate(doc,Y.encodeStateAsUpdate(peer));check(!model.source.includes('Retired'),'closed source observer removed');
 check(await reader.render()===false,'closed controls cannot render');
 doc.destroy();peer.destroy();
}
if(typeof module!=='undefined')module.exports={latexSharedReaderCases};
