// Early-core feedback must work before ui.js or the modal controller exists.
function createCoreLoadingView(host) {
    return {
        loading(){if(host){host.replaceChildren();host.textContent='Preparing application tools…';}},
        failure(error,retry){
            if(!host)return;
            host.replaceChildren();host.textContent=error.message||'Application tools could not load.';
            if(retry){const button=document.createElement('button');button.className='btn-small';button.textContent='Retry';button.onclick=()=>{button.disabled=true;void retry();};host.appendChild(button);}
            const reload=document.createElement('button');reload.className='btn-small btn-secondary';reload.textContent='Reload';reload.onclick=()=>window.location.reload();host.appendChild(reload);
        }
    };
}
