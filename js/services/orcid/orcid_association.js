// Captured account/session controller; no private association store or OAuth.
function createOrcidAssociationController(view,deps){
    let generation=0,request=null,profile=null,target=null,popupTimer=null;
    const current=()=>view.current()&&deps.current();
    const rows=()=>orcidAccountChoices(deps.accounts(),deps.parse);
    const owns=row=>current()&&deps.accounts().some(item=>item.key===row.key&&item.value===row.sourceValue);
    const feedback=error=>{deps.log(error);if(current())view.message(error.message||String(error));};
    const configure=()=>{if(current())deps.configure();};
    const api={
        add:configure,edit:()=>{if(current()){const row=rows().find(item=>item.key===view.selected());if(row)deps.editAccounts(row.key);else configure();}},
        async refresh(){
            if(!current())return false;
            const id=++generation;request?.abort();request=new AbortController();profile=null;target=null;view.render(null);
            try{const choices=rows();view.accounts(choices);const row=choices.find(item=>item.key===view.selected())||choices[0];
                if(!row){view.message('Add your ORCID account, or create an iD on ORCID first, then enter it here.');return false;}
                if(!row.uri)throw new Error('Edit this ORCID account and enter a valid ORCID iD.');
                view.message('Loading public profile…');
                const assertCurrent=()=>{if(id!==generation||!owns(row))throw new Error('The ORCID account or panel changed. Refresh the profile.');};
                const record=await readOrcidPublicRecord(row.uri,{fetch:deps.fetch,signal:request.signal,assertCurrent});assertCurrent();
                profile=parseOrcidRecord(record);target=row;view.render(profile,row.uri);view.message('');return true;
            }catch(error){if(id===generation&&current()&&error.name!=='AbortError')feedback(error);return false;}
        },
        open(mode){if(!current())return;if(mode==='edit'){const row=rows().find(item=>item.key===view.selected());if(row)deps.editAccounts(row.key,'tools');else deps.configure('tools');}else view.external('https://orcid.org/register',mode);},
        async display(){
            if(!current())return;
            try{
                if(!profile||!target||!owns(target))throw new Error('Load the current public profile before displaying it.');
                if(window.CList.startup?.ensureGroups&&!await window.CList.startup.ensureGroups(['reader-menus'],current,{partial:true}))throw new Error('Reader tools could not be prepared.');
                if(current()&&owns(target))view.display();
            }catch(error){feedback(error);}
        },
        export(format){if(!current())return;try{if(!profile||!target||!owns(target))throw new Error('Load the current public profile before exporting.');
            deps.download(orcidProfileExport(profile,target.uri,format),target.uri.slice(18)+'-profile.'+format,format==='json'?'application/json':format==='md'?'text/markdown':'application/x-bibtex');
            view.message('Profile export prepared. BibTeX summaries omit authors because full contributor lists were not fetched.');
        }catch(error){feedback(error);}},
        destroy(){generation++;request?.abort();if(popupTimer)deps.clearInterval(popupTimer);popupTimer=null;}
    };view.bind(api);return api;
}
window.CList.managementTools=window.CList.managementTools||{};
window.CList.managementTools.orcid=container=>{
    const identity=managementSessionSignature(),storage=window.CList.storage.kv;
    const sessionCurrent=()=>managementSessionSignature()===identity&&window.CList.storage.kv===storage;
    const view=createOrcidAssociationView(container);
    const returnToOrcid=()=>{if(!sessionCurrent()||!view.current())return;view.showProfile();return api.refresh();};
    const api=createOrcidAssociationController(view,{current:sessionCurrent,accounts:()=>window.CList.accounts||[],parse:parseAccountValue,fetch:(...args)=>window.fetch(...args),
        editAccounts:(key,mode='account')=>view.accountForm(kvstoreAccountsPanel({initialType:'ORCID',initialAccountKey:key,formOnly:true,isCurrent:()=>sessionCurrent()&&view.current(),onSaved:returnToOrcid,onCancel:returnToOrcid}),mode),
        configure:(mode='account')=>view.accountForm(kvstoreAccountsPanel({initialType:'ORCID',isCurrent:()=>sessionCurrent()&&view.current(),onSaved:returnToOrcid,onCancel:returnToOrcid}),mode),
        open:url=>window.open(url,'clist-orcid-profile','popup,width=950,height=750'),interval:(fn,ms)=>window.setInterval(fn,ms),clearInterval:id=>window.clearInterval(id),
        log:error=>console.error('[ORCID]',error),
        download:(text,name,type)=>downloadBlob(new Blob([text],{type}),name)
    });
    const observer=new MutationObserver(()=>{if(!view.current()||!sessionCurrent()){api.destroy();observer.disconnect();}});observer.observe(document.body,{childList:true,subtree:true});
    return api.refresh();
};
