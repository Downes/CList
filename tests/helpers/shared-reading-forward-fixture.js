async function sharedReadingForwardCases({createAction,createView,document,host,check}) {
 let valid=true,copies=0,statuses=[],errors=[],busy=[];let resolve,behavior=null;
 const action=createAction({current:()=>valid,busy:value=>busy.push(value),copy:async current=>{if(!current())return false;copies++;if(behavior)return behavior();return true;},status:text=>statuses.push(text),error:text=>errors.push(text)});
 const view=createView(host,{format:'latex',title:'Shared title'});view.link(action);
 const button=host.querySelector('button');check(button.textContent==='Copy reading link','reading copy control');
 check(host.querySelectorAll('button').length===1,'no owner/grant controls');
 check(await button.onclick()===true&&copies===1,'explicit copy dispatch');check(statuses.length===1&&statuses[0].includes('Anyone holding'),'forwarding scope explained');
 check(!host.textContent.includes('private-proof'),'invitation proof absent from DOM');
 behavior=()=>new Promise(done=>resolve=done);const pending=action();await Promise.resolve();const duplicate=action();check(pending===duplicate,'duplicate copy shares pending operation');
 valid=false;resolve(true);check(await pending===false&&statuses.length===1,'late copy does not claim success on replaced reader');
 check(await action()===false&&copies===2,'old controls cannot copy');
 valid=true;behavior=()=>false;check(await action()===false&&errors.length===1&&statuses.length===1,'clipboard failure never reports success');
 check(busy.at(-1)===false,'copy controls release after failure');
 view.linkBusy(true);check(button.disabled,'closed reader can disable control');
 host.replaceChildren();check(!view.current(),'replaced reading surface expires controls');
}
if(typeof module!=='undefined')module.exports={sharedReadingForwardCases};
