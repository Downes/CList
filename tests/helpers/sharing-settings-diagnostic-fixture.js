// Diagnostic only: real Share transport/controller/view, composer and modal shell.
// Simulated document/HTTP/storage; never contacts a service or changes access.
async function runSharingSettingsDiagnostic(check) {
    const root=document.createElement('div');root.id='collabDiv';document.body.appendChild(root);
    let available=false,gets=0,writes=0,composers=0,posted=0,installed=null;
    const target={docId:'diagnostic/document',server:'wss://diagnostic.invalid',title:'Diagnostic document',
        token:'synthetic-token',links:{edit:'https://diagnostic.invalid/doc/diagnostic/document/edit',read:'https://diagnostic.invalid/doc/diagnostic/document/read'}};
    const states=[],current=()=>root.isConnected;
    const controller=createCollabShareController(target,{
        writes:new Map(),writeKey:'diagnostic',current,contextCurrent:current,accessSettings:true,
        read:(value,assertCurrent)=>readCollabAccess(value,{assertCurrent,restBase:()=> 'https://diagnostic.invalid',
            fetch:async(url,options)=>{if(options?.method){writes++;throw Error('Unexpected write');}gets++;return available
                ?{ok:true,status:200,json:async()=>({allow_anonymous:false})}:{ok:false,status:404};}}),
        write:async()=>{writes++;throw Error('Unexpected settings write');},link:mode=>target.links[mode],
        copy:async()=>{},chatCurrent:()=>false,chat:()=>false,state:value=>states.push(value),
        post:captured=>{
            composers++;
            openCollabComposer({...captured,current},{
                owns:handler=>installed===handler,install:handler=>{installed=handler;},release:handler=>{if(installed===handler)installed=null;},
                hasRich:()=>false,schedule:()=>0,clear:()=>{},getCompletion:()=>null,setCompletion:()=>{},
                publishing:()=>false,post:async()=>{posted++;},state:()=>{}
            });
        }
    },createCollabShareView());
    try {
        check(await controller.load()===false,'initial simulated404 remains a visible read failure');
        const modal=document.getElementById('generic-modal');
        check(!!modal&&modal.textContent.includes('HTTP 404'),'Share modal remains present after settings404');
        check(composers===0&&!document.getElementById('collab-share-post-overlay'),'failed settings read never opens announcement composer');
        available=true;
        const review=modal.querySelectorAll('button').find
            ? modal.querySelectorAll('button').find(button=>button.textContent==='Check current settings')
            : Array.from(modal.querySelectorAll('button')).find(button=>button.textContent==='Check current settings');
        await review.onclick();
        check(gets===2&&states.at(-1).phase==='ready','Check current settings recovers using a second GET');
        check(document.getElementById('generic-modal')===modal,'checking settings preserves the same Share modal');
        check(composers===0&&!document.getElementById('collab-share-post-overlay'),'successful settings check never opens announcement composer');
        await review.onclick();
        check(gets===3&&composers===0,'repeated settings check remains read-only');
        check(writes===0&&posted===0,'settings checks change no permissions and publish nothing');
        const post=Array.from(modal.querySelectorAll('button')).find(button=>button.textContent==='Post');
        post.onclick();
        check(composers===1&&!!document.getElementById('collab-share-post-overlay'),'explicit Post opens the real announcement composer');
        check(!document.getElementById('generic-modal'),'composer deliberately replaces Share modal');
        check(root.querySelector('textarea').value.includes(target.links.edit),'composer contains captured editing link');
        check(posted===0&&writes===0,'opening composer alone publishes nothing and changes no access');
        document.getElementById('collab-share-close-btn').onclick();
        check(!document.getElementById('collab-share-post-overlay'),'Cancel removes announcement composer');
        check(installed===null&&posted===0&&writes===0,'Cancel restores editor ownership without publication');
    } finally {controller.dispose();root.remove();document.getElementById('generic-modal')?.remove();}
}
