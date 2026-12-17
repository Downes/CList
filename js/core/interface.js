//  interface.js  -  helper and utility functions for the user interface
//  Part of CList, the next generation of learning and connecting with your community
//
//  Version version 0.1 created by Stephen Downes on January 27, 2025
//
//  Copyright Stephen Downes 2025
//  Licensed under Creative Commons Attribution 4.0 International https://creativecommons.org/licenses/by/4.0/
//
//  This software carries NO WARRANTY OF ANY KIND.
//  This software is provided "AS IS," and you, its user, assume all risks when using it.
//
//  Contents (existing section numbering retained):
//    1. Shared pane bridge — state/persistence/open/close/resize are in pane-* modules
//    4. Left/right panel content & overlay sections
//    5. Feed menu
//    6–7. Navigation module startup and mobile compatibility helpers
//    8. Modal dialogs
//
//  Function declarations are hoisted and event-listener callbacks only run
//  after the whole script has loaded, so the order of the sections below is
//  purely for readability — nothing here depends on file position.

// ============================================================================
// 1. Pane layout — DOM refs & state
// ============================================================================

// Integration aliases retained for existing annotation/collab reveal paths and delegated clicks.
const mainContent = document.getElementById('main-content');
const leftPane = document.getElementById('left-pane');
const readPane = document.getElementById("read-pane");

// Layout commands, storage and drag sizing are owned by pane-state.js,
// pane-view.js and panes.js. Gesture interpretation remains below.
if (!window.CList.startup) document.addEventListener('DOMContentLoaded',()=>paneController().restore());

// ============================================================================
// 4. Left/right panel content & overlay sections
// ============================================================================

function openLeftInterface(content) {
    if(content?.id!=='find-section'&&typeof invalidateFindPanel==='function')invalidateFindPanel();
    openLeftPane();
    hideLeftOverlaySections();
    const leftContent = document.getElementById('left-content');
    leftContent.innerHTML = '';

    const panel = document.createElement('div');
    panel.id = 'left-interface';
    panel.className = 'left-interface';

    if (typeof content === 'string') {
        panel.innerHTML = content;
    } else if (content instanceof Element) {
        panel.appendChild(content);
    }

    leftContent.appendChild(panel);
}

function openRightInterface(panelId) {
    if (panelId !== 'save-instructions' && typeof invalidateSavePanel === 'function') invalidateSavePanel();
    if (panelId !== 'load-instructions' && typeof invalidateEditorControls === 'function') invalidateEditorControls();
    if (panelId !== 'editor-instructions' && typeof invalidateEditorPicker === 'function') invalidateEditorPicker();
    openRightPane();
    const rightContent = document.getElementById('right-content');
    Array.from(rightContent.children).forEach(child => { child.style.display = 'none'; });
    const panel = document.getElementById(panelId);
    if (panel) panel.style.display = 'block';
}

function toggleFormDisplay(formId,column,on) {
    const form = document.getElementById(formId);
    if (column === 'left') { openLeftPane(); }
    form.style.display = form.style.display === 'block' ? 'none' : 'block';
    if (on) { form.style.display = 'block'; }
}

function toggleDiv(divOrId,column,on) {
    const div = typeof divOrId === 'string' ? document.getElementById(divOrId) : divOrId;
    if (column === 'left') { openLeftPane(); }
    else if (column === 'right') { openRightPane(); }
    if (div) {
        const currentDisplay = window.getComputedStyle(div).display;
        div.style.display = currentDisplay === 'none' ? 'block' : 'none';
        if (on) { div.style.display = 'block'; }
    } else {
        console.error('Div not found');
    }
}

// Chat, audio, and feed options all overlay the same absolutely-positioned
// region of #left-pane-body, so only one may be visible at a time.
function hideLeftOverlaySections() {
    document.querySelectorAll('.left-pane-overlay-section').forEach(el => {
        el.style.display = 'none';
    });
}

function showLeftOverlaySection(id) {
    hideLeftOverlaySections();
    const el = document.getElementById(id);
    if (el) { el.style.display = 'block'; }
    else { console.error('Div not found: ' + id); }
}

function toggleLeftOverlaySection(id) {
    const el = document.getElementById(id);
    if (!el) { console.error('Div not found: ' + id); return; }
    if (window.getComputedStyle(el).display === 'none') {
        showLeftOverlaySection(id);
    } else {
        el.style.display = 'none';
    }
}

// ============================================================================
// 5. Feed menu
// ============================================================================
// Rendering/dispatch now live in reader-view.js and reader.js.

// Keyboard/feed-entry/touch navigation now uses navigation-{state,view}.js
// and navigation.js. Public pane helpers remain compatible.
if (window.CList.startup) window.CList.startup.afterFeatures(()=>navigationController());
else document.addEventListener('DOMContentLoaded',()=>navigationController());
function mobShowRead(){return paneController().show('read');}
function mobShowWrite(){return paneController().show('write');}
function mobShowLeft(){return openLeftPane();}
function mobShowRight(){return openRightPane();}

// Navigation buttons can be selected during background preparation. Their existing
// actions execute only after full runtime readiness, with the original session and
// latest menu intent still current. Pane toggles and ready Accounts stay immediate.
(function bindStartupMenuActions(){
    const startup=window.CList.startup,root=document.getElementById('main-container');
    if(!startup?.runAction||!root?.addEventListener)return;
    const actions={openLeftButton:()=>{window.performance?.mark?.('clist:readMenuReady');return playRead();},openFindButton:()=>{window.performance?.mark?.('clist:findMenuReady');return playFind();},accountButton:()=>playAccounts(),meButton:()=>playMe(),
        openChatButton:()=>openChatFromMenu(),chatButton:()=>toggleChatFromMenu(),
        'load-button':()=>playLoad(),'save-button':()=>playSave(),'post-button':()=>playPost(),'editor-indicator':()=>playEditorSwitch()};
    const native=new Set(['loginButton','registerButton','logoutButton','snapLeftBtn','snapRightBtn']);
    const buttons=new Map([...Object.keys(actions),...native].map(id=>[id,document.getElementById(id)]));
    const menu=root.querySelector?.('button[title="Menu"]');
    root.addEventListener('click',event=>{
        const button=event.target.closest?.('button');
        if(button&&button===menu){startup.cancelPendingAction();return;}
        if(!button||buttons.get(button.id)!==button)return;
        if(native.has(button.id)||startup.phase()==='ready'||(button.id==='accountButton'&&window.CList.state.sessionLifecycle?.phase==='ready'&&typeof kvstoreAccountsPanel==='function')){
            startup.cancelPendingAction();return;
        }
        event.preventDefault();event.stopImmediatePropagation();
        const C=window.CList,scope=()=>JSON.stringify([C.config.flaskSiteUrl,C.state.authEpoch||0,C.state.username,getSiteSpecificCookie(C.config.flaskSiteUrl,C.keys.ACCESS_TOKEN),!!C.isLocalMode?.()]);
        let source;
        try{source=scope();}
        catch(error){console.error('Could not capture tool session:',error);showErrorModal(error.message,{title:'Could not open tool'});return;}
        const current=()=>{try{return window.CList===C&&button.isConnected&&scope()===source;}catch{return false;}};
        showStatusMessage('Preparing '+button.textContent.trim()+'…');
        const guestGroups=!isRegistered()?{openLeftButton:['public-feed-presentation'],openFindButton:['find-framework'],'editor-indicator':['editor-framework'],'load-button':['local-pages-files'],'save-button':['local-pages-files','publishing-save']}[button.id]:null;
        const groups=guestGroups||(button.id==='openLeftButton'&&C.state.sessionLifecycle?.phase==='ready'?['reader-menus']:null);
        void startup.runAction(actions[button.id],current,groups?{groups}:undefined);
    },true);
})();

// ============================================================================
// 8. Modal dialogs
// ============================================================================

function createModalShell(content, opts, modalId, contentId) {
    document.getElementById(modalId)?.remove();
    const modal=document.createElement('div');modal.id=modalId;
    const surface=document.createElement('div');surface.id=contentId;
    const body=opts.wide?document.createElement('div'):surface;
    if(opts.wide){surface.classList.add('modal-content--wide');body.className='modal-body';}
    if(typeof content==='string')body.innerHTML=content;else body.appendChild(content);
    const close=()=>{
        if(modal.isConnected===false)return;
        try{if(opts.onClose?.()===false)return;modal.remove();}
        catch(error){console.error('Could not close dialog:',error);showStatusMessage('Could not close dialog: '+error.message);}
    };
    if(opts.wide){
        const sourceTitle=body.querySelector('h1,h2,h3');
        const bar=document.createElement('div');bar.className='command modal-command';
        const title=document.createElement('h2');title.className='modal-title';title.textContent=opts.title||sourceTitle?.textContent||'CList';
        if(sourceTitle)sourceTitle.classList.add('modal-source-title');
        const button=document.createElement('button');button.type='button';button.className='clist-action-btn modal-close';button.title=opts.closeLabel||'Close';button.setAttribute('aria-label',button.title);
        const icon=document.createElement('span');icon.className='material-icons md-18 md-light';icon.textContent='close';icon.setAttribute('aria-hidden','true');button.appendChild(icon);button.onclick=close;
        // Sections are existing view-owned nodes, not render callbacks: switching keeps drafts/listeners alive.
        if((opts.sections?.length || modalId==='generic-modal-stacked') && typeof content !== 'string'){
            body.classList.add('modal-columns');
            const nav=document.createElement('nav');nav.className='account-list modal-options';nav.setAttribute('aria-label','Dialog options');
            content.classList.add('modal-detail');
            if (modalId==='generic-modal-stacked') {
                const back=document.createElement('button');back.type='button';back.className='btn-small account-button';back.textContent='← Back';back.onclick=close;nav.appendChild(back);
            }
            const entries=(opts.sections||[]).map(section=>{
                const option=document.createElement('button');option.type='button';option.className='btn-small account-button';
                const icon=document.createElement('span');icon.className='material-icons';icon.textContent=section.icon||'chevron_right';icon.setAttribute('aria-hidden','true');
                const label=document.createElement('span');label.textContent=section.label;option.append(icon,label);
                nav.appendChild(option);return {section,option};
            });
            const select=selected=>{
                if(!modal.isConnected || document.getElementById(modalId)!==modal)return;
                for(const entry of entries){
                    const active=entry===selected;entry.section.content.hidden=entry.section.content!==selected.section.content;
                    entry.option.setAttribute('aria-pressed',String(active));
                }
                if(selected.section.onSelect){
                    try{Promise.resolve(selected.section.onSelect()).catch(error=>{console.error('Dialog option failed:',error);showStatusMessage(error.message||'Could not open dialog option.');});}
                    catch(error){console.error('Dialog option failed:',error);showStatusMessage(error.message||'Could not open dialog option.');}
                }
            };
            for(const entry of entries){
                entry.section.content.hidden=entry.section.content!==entries[0].section.content;
                entry.option.setAttribute('aria-pressed',String(entry===entries[0]));
                entry.option.onclick=()=>select(entry);
            }
            body.insertBefore(nav,content);
        }
        bar.append(title,button);surface.append(bar,body);
        modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label',title.textContent);
    }else if(!opts.hideDefaultClose){
        const button=document.createElement('button');button.textContent='Close';button.style.position='absolute';button.addEventListener('click',close);surface.appendChild(button);
    }
    modal.appendChild(surface);document.body.appendChild(modal);
    if (opts.wide) {
        // Use the existing interior class for initial and asynchronously mounted actions.
        // Navigation and icon-only chrome retain their shared presentation.
        const styleActions = () => {
            for (const action of body.querySelectorAll('button, input[type="submit"], input[type="button"], a.btn-small, a.btn')) {
                if (action.classList.contains('account-button') || action.classList.contains('clist-action-btn')) continue;
                const label = (action.textContent || action.value || '').trim();
                const exempt = /^(?:delete|cancel)\b/i.test(label) || action.classList.contains('kv-delete-btn') || action.classList.contains('kv-cancel-btn');
                if (!exempt) action.classList.add('btn-small','btn-interior');
            }
        };
        styleActions();
        const observer = new MutationObserver(() => {
            if (!modal.isConnected) { observer.disconnect(); return; }
            styleActions();
        });
        observer.observe(body,{childList:true,subtree:true,characterData:true});
    }
}
function showModal(content, opts = {}) {
    createModalShell(content,opts,'generic-modal','modal-content');
}

// A stacked shell leaves the underlying dialog and its unfinished content intact.
function showStackedModal(content, opts = {}) {
    createModalShell(content,opts,'generic-modal-stacked','modal-content-stacked');
}

function closeStackedModal() {
    document.getElementById('generic-modal-stacked')?.remove();
}

function showLoader() {
    const loader = window.CList.ui.view.loadingIndicator;
    if (loader) {
        loader.style.display = 'flex';
        loader.offsetHeight;
    }
}


// One visibility control for password fields, including later service forms.
function enhancePasswordFields(root = document) {
    for (const input of root.querySelectorAll('input[type="password"]')) {
        if (input.dataset.visibilityControl || (input.id && document.getElementById(input.id + 'Toggle'))) continue;
        input.dataset.visibilityControl = 'true';
        const wrapper = document.createElement('span'); wrapper.className = 'password-input';
        input.parentNode.insertBefore(wrapper,input); wrapper.appendChild(input);
        const button = document.createElement('button'); button.type = 'button';
        button.className = 'clist-action-btn password-visibility-toggle';
        const icon = document.createElement('span'); icon.className = 'material-icons md-18 md-light';icon.setAttribute('aria-hidden','true');
        button.appendChild(icon); wrapper.appendChild(button);
        if (input.id) button.setAttribute('aria-controls',input.id);
        const render = () => {
            const visible = input.type === 'text';
            button.title = visible ? 'Hide text' : 'Show text'; button.setAttribute('aria-label',button.title);
            button.setAttribute('aria-pressed',String(visible)); icon.textContent = visible ? 'visibility_off' : 'visibility';
        };
        button.onclick = () => {
            if (!input.isConnected || input.disabled) return;
            const start = input.selectionStart, end = input.selectionEnd;
            input.type = input.type === 'password' ? 'text' : 'password'; render();
            input.focus(); if (start !== null && end !== null) input.setSelectionRange(start,end);
        };
        render();
    }
}
if (typeof MutationObserver === 'function') {
    enhancePasswordFields();
    const passwordFieldsObserver = new MutationObserver(() => enhancePasswordFields());
    passwordFieldsObserver.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['type']});
}
