// Following controls and visible feedback. No credential or storage access.
window.CList.ui.following = {
    mount(back,retry) {
        const root=document.createElement('div');root.className='account-list';
        const button=document.createElement('button');button.className='btn-small account-button';button.textContent='← Back';button.onclick=back;
        const notice=document.createElement('div');notice.className='me-status';notice.hidden=true;
        const list=document.createElement('div');list.id='following-list';
        const helpButton=document.createElement('button');helpButton.className='btn-small account-button';helpButton.textContent='Help';helpButton.setAttribute('aria-expanded','false');helpButton.setAttribute('aria-controls','following-help');
        const help=document.createElement('p');help.id='following-help';help.className='list-tip';help.hidden=true;
        help.textContent='People you follow. Their annotations appear alongside your own when you view annotation threads. Select a person to open their public identity profile. Read announcements opens their shared-document announcements in the Read pane. Unfollow removes them from your following list.';
        helpButton.onclick=()=>{help.hidden=!help.hidden;helpButton.setAttribute('aria-expanded',String(!help.hidden));};
        root.append(button,notice,list,helpButton,help);return {root,notice,list};
    },
    message(panel,text,error=false) {panel.notice.className=error?'error-message':'me-status';panel.notice.textContent=text;panel.notice.hidden=!text;},
    loading(panel,busy) {panel.list.setAttribute('aria-busy',String(busy));},
    rows(panel,items,domain,unfollow,pending,readAnnouncements) {
        panel.list.textContent='';const rows=new Map();
        for(const item of items){
            const row=document.createElement('div');row.className='following-entry';
            const label=document.createElement('span');label.className='following-name';
            const parts=item.did.split(':'),name=parts.at(-1)||item.did,host=parts[2]||'';
            if(parts[0]==='did'&&parts[1]==='web'&&/^[a-z0-9.-]+$/i.test(host)){
                const link=document.createElement('a');link.href=`https://${host}/users/${encodeURIComponent(name)}/did.html`;
                link.className='btn-small account-button';link.target='_blank';link.rel='noopener noreferrer';link.textContent=host===domain?name:`${name} (${host})`;label.appendChild(link);
            }else {label.textContent=item.did;label.className='btn-small account-button';}
            const button=document.createElement('button');button.className='btn-small btn-interior';button.textContent='Unfollow';button.disabled=pending.has(item.key);
            const handle={row,button};button.onclick=()=>unfollow(item,handle);row.append(label,button);if(readAnnouncements){const read=document.createElement('button');read.className='btn-small btn-interior';read.textContent='Read announcements';read.onclick=()=>readAnnouncements(item,handle);row.appendChild(read);}panel.list.appendChild(row);rows.set(item.key,handle);
        }
        return rows;
    },
    busy(handle,busy) {handle.button.disabled=busy;},
    removed(panel,handle) {handle.row.remove();this.message(panel,panel.list.children.length?'':'Not following anyone yet.');},
    error(panel,error) {console.error('[Following]',error);this.message(panel,error?.message||String(error),true);},
};


function renderFollowingDocumentAnnouncements(container,result,did,current) {
    container.textContent='';
    const title=document.createElement('h3');title.textContent='Shared documents — '+did;container.appendChild(title);
    const notice=document.createElement('p');notice.className='feed-status-message';notice.textContent=result.warnings.join(' ')||(!result.items.length?'No shared-document announcements published here yet.':'');container.appendChild(notice);
    for(const announcement of result.items){
        const row=document.createElement('div'),heading=document.createElement('h4'),message=document.createElement('p'),details=document.createElement('p'),open=document.createElement('button');
        heading.textContent=announcement.document.title;message.textContent=announcement.message;
        details.textContent=announcement.document.format+' · '+(announcement.invitation.role==='read'?'Reading invitation':'Editing invitation')+' · '+announcement.publishedAt;
        open.className='btn btn-small';open.textContent='Open in CList';
        open.onclick=async()=>{if(!current()||!row.isConnected||open.disabled)return;open.disabled=true;try{await window.openCollabUrl(announcement.invitation.link,()=>current()&&row.isConnected);}catch(error){console.error('Could not open announced document:',error);if(current()&&row.isConnected)showServiceError(row,'Could not open document','The invitation could not be opened. It may have expired or been revoked.');}finally{if(current()&&row.isConnected)open.disabled=false;}};
        row.append(heading,message,details,open);container.appendChild(row);
    }
}
