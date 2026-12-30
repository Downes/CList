/// <reference path="./reader-types.js" />
// Copyright Stephen Downes 2026. CC BY 4.0; provided AS IS, without warranty.
// Returns a DOM element for the icon appropriate for the given account type.
// accountData (the parsed account, if available) lets a type's icon vary by
// the account's own data -- e.g. LOCALRSS shows a podcast icon once hasAudio
// is set (see _localrssMaybePersistHasAudio() in localrss.js), never by name.
function accountIcon(type, accountData) {
    if (type === 'Mastodon') {
        const span = document.createElement('span');
        span.className = 'account-icon-img';
        span.setAttribute('aria-label', 'Mastodon');
        return span;
    }
    if (type === 'LOCALRSS') {
        const span = document.createElement('span');
        span.className = 'material-icons';
        span.textContent = (accountData && accountData.hasAudio) ? 'podcasts' : 'rss_feed';
        return span;
    }
    const materialIcons = {
        'Bluesky':   'cloud',
        'WordPress': 'article',
        'Blogger':   'article',
        'Calendar': 'event_available',
        'CalendarOwn': 'calendar_month',
    };
    const span = document.createElement('span');
    span.className = 'material-icons';
    span.textContent = materialIcons[type] || 'account_circle';
    return span;
}


const _readerFeedMenus = new WeakMap();
function readPanel() {
    const panel = document.createElement('div'); panel.id = 'read-section';
    panel.innerHTML = '<div id="read-account-list"></div><div id="select-account"></div><div id="account-status"></div>';
    return panel;
}
window.CList.ui.reader = {
    open() { openLeftInterface(readPanel()); },
    openPublic() {
        openLeftInterface(document.createElement('div'));
        if (typeof renderPublicFeedsList === 'function') renderPublicFeedsList(document.getElementById('left-content'));
    },
    accounts(accounts, { annotations, collections, calendar, surveyLink, sharedWithMe, onSharedWithMe, onAccount, onAnnotations, onCollections, onCalendar, onSurveyLink }) {
        const container = document.getElementById('read-account-list'); if (!container) return;
        container.innerHTML = '';
        const list = makeAccountList('Select an account to read', accounts,
            account => (typeof readerAccountReadable==='function'?readerAccountReadable(account):(account.permissions||'').includes('r')) && !['Annotate', 'Hypothesis', 'Calendar'].includes(account.type), onAccount);
        for (const [visible, label, icon, action] of [[annotations, 'Annotations', 'rate_review', onAnnotations],
            [collections, 'Collections', 'collections_bookmark', onCollections],
            [calendar, 'Calendar', 'calendar_month', onCalendar],
            [sharedWithMe, 'Shared with me', 'folder_shared', onSharedWithMe],
            [surveyLink, 'Open a survey', 'ballot', onSurveyLink]]) {
            if (!visible) continue;
            const button = document.createElement('button'); button.className = 'btn-small account-button'; button.onclick = action;
            const symbol = document.createElement('span'); symbol.className = 'material-icons'; symbol.textContent = icon;
            const text = document.createElement('span'); text.textContent = label; button.append(symbol, text); list.appendChild(button);
        }
        container.appendChild(list);
    },
    menu(names, selected, onAction, busy, { translate = true } = {}) {
        const container = window.CList.ui.view.feedMenu; if (!container) return;
        _readerFeedMenus.get(container)?.dispose();
        container.innerHTML = '';
        if (!names.length) return;
        const selectedKeys = selected instanceof Set ? selected : new Set(Array.isArray(selected) ? selected : [selected]);
        const definitions = names.map(name => ({ id: name, label: name,
            selected: selectedKeys.has(name), run: () => onAction(name) }));
        const menu = createActionMenu(definitions,
            createActionMenuView(container, 'btn btn-small feed-filter-btn'), error => this.failed(error));
        menu.setBusy(busy);
        if (translate) {
            const translateBtn = document.createElement('button'); translateBtn.id = 'translation-toggle-btn'; translateBtn.className = 'btn btn-small';
            translateBtn.textContent = 'Translate: ' + (translationEnabled ? 'ON' : 'OFF'); translateBtn.onclick = toggleTranslation;
            container.appendChild(translateBtn);
        }
        const shell = createMenuShell(createMenuShellView(container,
            { title: 'Feed menu', popoutTitle: 'Pop out feed menu' }), error => showStatusMessage(error.message));
        _readerFeedMenus.set(container, { setBusy: value => menu.setBusy(value),
            dispose() { shell.dispose(); menu.dispose(); } });
    },
    busy(value) { const container = window.CList.ui.view.feedMenu; if (container) _readerFeedMenus.get(container)?.setBusy(value); },
    selected(account) {
        const container = document.getElementById('selectedAccount'); if (!container) return;
        container.innerHTML = ''; container.appendChild(accountIcon(account.type, account));
        container.appendChild(document.createTextNode(account.title || account.type));
    },
    begin(account, state, names, onAction, initialize) {
        this.menu(names, state.feedName, onAction, true); this.selected(account);
        if (initialize && window.CList.ui.view.feedContainer) window.CList.ui.view.feedContainer.innerHTML = '';
        if (initialize && window.CList.ui.view.loadingIndicator) window.CList.ui.view.loadingIndicator.style.display = 'none';
    },
    complete(account) { this.selected(account); this.busy(false); },
    clearStatus() {
        const status = document.getElementById('account-status'); if (!status) return;
        status.innerHTML = ''; status.style.display = 'none';
    },
    reset() {
        if (window.CList.ui.view.loadingIndicator) window.CList.ui.view.loadingIndicator.style.display = 'none';
        const selected = document.getElementById('selectedAccount'); if (selected) selected.innerHTML = '';
        const menu = window.CList.ui.view.feedMenu;
        if (menu) _readerFeedMenus.get(menu)?.dispose();
        if (menu) menu.innerHTML = '';
        this.clearStatus();
    },
    // Private document content must never enter the ordinary feed renderer:
    // no feed metadata, remote URLs, action menus, HTML, or automatic fetches.
    privateDocument(model, context) {
        if(!context.isCurrent())return;
        const container=window.CList.ui.view.feedContainer;
        if(!container)return;
        const article=document.createElement('article');article.className='feed-status-message';
        const heading=document.createElement('h2');heading.textContent=model.title;
        const body=document.createElement('p');body.textContent=model.text;body.style.whiteSpace='pre-wrap';body.style.overflowWrap='anywhere';
        article.append(heading,body);
        if(model.references?.length){
            const label=document.createElement('strong');label.textContent='References';article.appendChild(label);
            const refs=document.createElement('ol');
            for(const ref of model.references){const li=document.createElement('li');li.textContent=[ref.author_name,ref.title,ref.feed,ref.url].filter(Boolean).join(' | ');refs.appendChild(li);}
            article.appendChild(refs);
        }
        container.textContent='';container.appendChild(article);
        context.signal.addEventListener('abort',()=>article.remove(),{once:true});
    },
    render(items, options) { return window.CList.ui.renderFeed(items, window.CList.ui.view.feedContainer, options); },
    failed(error) { console.error('Error loading feed:', error); showServiceError('feed-container', 'Could not load feed', error.message); },
    accountsFailed(error) { console.error('Could not load accounts:', error); showErrorModal('Could not load accounts: ' + error.message, { title: 'Could Not Load Accounts' }); },
    invalidAccount() { showErrorModal('Could not read a readable account. It may have been removed or changed.', { title: 'Account Data Error' }); },
    unsupported(type) { showErrorModal('Unsupported reader account type: ' + type, { title: 'Unsupported Account Type' }); },
};
