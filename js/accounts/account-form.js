/// <reference path="../core/clist-types.js" />
// Schema-based account form view. Persistence belongs to account-state.js.
// Copyright Stephen Downes 2026. CC BY 4.0; provided AS IS, without warranty.

// A service address typed by the user, reduced to its origin (spec §4.1): https, or http only
// for a service on this machine. Returns null for anything with a path, query or user info.
function serviceOriginFromInput(value) {
    let url;
    try { url = new URL(String(value || '').trim()); } catch { return null; }
    const local = url.protocol === 'http:' && (url.hostname === '127.0.0.1' || url.hostname === 'localhost');
    if ((url.protocol !== 'https:' && !local) || url.username || url.password || url.search || url.hash) return null;
    if (url.pathname !== '/' && url.pathname !== '') return null;
    return url.origin;
}

/**
 * @param {HTMLElement} root
 * @param {CListAccountFormCallbacks} callbacks
 * @returns {CListAccountForm}
 */
function createAccountForm(root, callbacks) {
    let schema = null;
    let baseData = {};
    let dirty = false;
    let generation = 0, revision = 0, buildSource = null;
    const fields = root.querySelector('#form-fields');
    const control = key => root.querySelector('#' + key + 'Input');
    const authorization = createAccountReauthorizationController({
        capture: () => captureOAuthIssuerSource(), current: source => currentOAuthIssuerSource(source),
        prepare: (current, type) => window.CList.startup?.ensureAccountTypes
            ? window.CList.startup.ensureAccountTypes([type], current)
            : window.CList.startup?.ensureGroups?.(null, current) ?? true,
        state: value => { window.CList.state.accountReauthorization = value; }, log: error => console.error('[Account reauthorization]', error),
    });

    function read(validate = true) {
        if (!schema) throw new Error('No account type selected.');
        const key = (control('_key')?.value || '').trim();
        const data = { ...structuredClone(baseData), type: schema.type };
        if (schema.instanceFromKey) data.instance = key;
        for (const field of schema.fields) data[field.key] = field.inputType === 'checkbox' ? !!control(field.key)?.checked : control(field.key)?.value ?? field.default ?? '';
        const publicControl = root.querySelector('#publicCheckbox');
        if (publicControl) data.public = publicControl.checked;
        if (validate && !key) throw new Error('Please enter a value for "' + schema.kvKey.label + '".');
        if (validate && !data.title) throw new Error('Please enter a Title.');
        if (validate) for (const field of schema.fields) {
            if (field.inputType !== 'url' || !data[field.key]) continue;
            let parsed;
            try { parsed = new URL(data[field.key]); } catch { parsed = null; }
            if (!parsed || !/^https?:$/.test(parsed.protocol)) {
                throw new Error('Please enter a valid URL (starting with http:// or https://) for "' + field.label + '".');
            }
        }
        return { key, data };
    }

    function makeFieldRow(field, mode, value) {
        const input = document.createElement('input');
        input.id = field.key + 'Input';
        input.value = value || '';
        if (field.inputType === 'hidden') { input.type = 'hidden'; return input; }
        const row = document.createElement('div');
        const label = document.createElement('label');
        label.textContent = field.label;
        row.appendChild(label);
        const editable = mode === 'create' || field.editable;
        if (field.inputType === 'oauth' || !editable) {
            const display = document.createElement('div');
            display.className = 'field-display';
            display.textContent = field.inputType === 'oauth'
                ? (value ? '(token stored)' : '(no token)') : (value || '');
            row.appendChild(display);
            input.type = 'hidden';
            row.appendChild(input);
            if (field.inputType === 'oauth' && mode === 'edit') {
                const reauthorize = window.CList.accountHooks?.[schema.type]?.reauthorize;
                if (reauthorize) {
                    const button = document.createElement('button');
                    button.type = 'button'; button.className = 'btn btn-small';
                    button.textContent = 'Re-authorize';
                    const mounted = generation, feedback = document.createElement('p'); feedback.setAttribute('role', 'status');
                    const current = () => {
                        if (generation !== mounted || root.isConnected === false || !currentOAuthIssuerSource(buildSource)) return false;
                        for (let node = button; node; node = node.parentNode) {
                            if (node.style?.display === 'none' || node.hidden) return false;
                            if (node === root) return true;
                        }
                        return false;
                    };
                    const accountType = schema.type;
                    const view = { current, type: accountType, invoke: (request, options) => {
                        const registered = window.CList.accountHooks?.[accountType]?.reauthorize;
                        if (typeof registered !== 'function') throw new Error('Account reauthorization is unavailable. Reload to try again.');
                        return registered(request, options);
                    },
                        busy: value => { button.disabled = value; },
                        error: error => { if (current()) { feedback.className = 'error-message'; feedback.textContent = error.message; } },
                        capture() {
                            feedback.textContent = '';
                            const base = baseData, capturedRevision = revision;
                            const nodes = Array.from(fields.querySelectorAll('input,select,textarea')).map(node => [node, node.value, node.checked, node.type]);
                            return { request: read(false), current() {
                                if (!current() || baseData !== base || revision !== capturedRevision) return false;
                                const live = Array.from(fields.querySelectorAll('input,select,textarea'));
                                return live.length === nodes.length && nodes.every(([node, value, checked, type], index) => live[index] === node && node.value === value && node.checked === checked && node.type === type);
                            } };
                        },
                    };
                    button.onclick = () => current() && authorization.start(view);
                    authorization.bind(view); row.append(button, feedback);
                }
                const manual = document.createElement('button');
                manual.type = 'button'; manual.className = 'btn btn-small';
                manual.textContent = 'Enter manually';
                manual.onclick = () => {
                    display.style.display = 'none'; manual.style.display = 'none';
                    input.type = 'password'; input.placeholder = 'Paste access token';
                    revision++; authorization.changed();
                    input.focus();
                };
                row.appendChild(manual);
            }
        } else {
            input.type = field.inputType === 'checkbox' ? 'checkbox' : field.inputType === 'password' ? 'password' : field.inputType === 'url' ? 'url' : 'text';
            if (field.inputType === 'checkbox') { input.checked = value === true; label.htmlFor = input.id; row.className = 'public-toggle'; }
            input.placeholder = field.placeholder || '';
            row.appendChild(input);
            if (field.inputType === 'checkbox') row.insertBefore(input, label);
        }
        return row;
    }

    function build(nextSchema, mode, data) {
        generation++; revision++;
        buildSource = captureOAuthIssuerSource();
        schema = nextSchema;
        baseData = structuredClone(data);
        delete baseData._key;
        fields.innerHTML = '';
        const originRow = mode === 'create' && schema.keyIsOrigin ? makeOriginRow(data._key || '') : null;
        fields.appendChild(originRow ? originRow.row : makeFieldRow({ ...schema.kvKey, key: '_key', inputType: 'text', editable: false }, mode, data._key || ''));
        for (const field of schema.fields) {
            fields.appendChild(makeFieldRow(field, mode, data[field.key] ?? field.default ?? ''));
        }
        const publicCapable = new Set(['Mastodon', 'Bluesky', 'WordPress', 'Blogger', 'Annotate', 'Hypothesis', 'ORCID']);
        if (publicCapable.has(schema.type)) {
            const row = document.createElement('div'); row.className = 'public-toggle';
            const checkbox = document.createElement('input'); checkbox.type = 'checkbox';
            checkbox.id = 'publicCheckbox'; checkbox.checked = data.public || false;
            const label = document.createElement('label'); label.htmlFor = checkbox.id;
            label.textContent = 'Make public (include in your DID document)';
            row.append(checkbox, label); fields.appendChild(row);
        }
        const decoratedGeneration = generation, decoratedSource = buildSource;
        window.CList.accountHooks?.[schema.type]?.decorateForm?.({
            root, container: fields, mode, key: data._key || '', data: structuredClone(baseData),
            isDirty: () => dirty, close: callbacks.close,
            isCurrent: () => generation === decoratedGeneration && root.isConnected !== false
                && root.style.display !== 'none' && root.querySelector('#sharedForm')?.style.display !== 'none'
                && currentOAuthIssuerSource(decoratedSource),
            getAccountFlow: callbacks.getAccountFlow,
            updateAccount: updated => {
                baseData = structuredClone(updated);
                callbacks.updateAccount(data._key, updated);
            },
        });
        dirty = false;
        // Suggestions arrive after the form is built; a later build discards them.
        const built = generation;
        return { offerOrigins: entries => { if (originRow && generation === built) originRow.offer(entries); } };
    }

    // The account key is the service's own origin (schema.keyIsOrigin), so offer the services
    // the user's account server suggests as a list. "Other…" keeps any service reachable: the
    // list is a convenience, never a limit on which service the user may choose.
    function makeOriginRow(value) {
        const row = document.createElement('div');
        const label = document.createElement('label');
        const select = document.createElement('select');
        select.id = '_keyInput'; label.htmlFor = select.id; label.textContent = schema.kvKey.label;
        const addOption = (origin, text) => {
            let option = Array.from(select.querySelectorAll('option')).find(entry => entry.value === origin);
            if (!option) { option = document.createElement('option'); option.value = origin; select.appendChild(option); }
            option.textContent = text; return option;
        };
        addOption('', 'Choose a service, or use Other…');
        if (value) addOption(value, value);
        select.value = value;
        const other = document.createElement('button');
        other.type = 'button'; other.className = 'btn-small btn-interior';
        other.textContent = 'Other…'; other.title = 'Use a service that is not in the list';
        const mounted = generation;
        other.onclick = () => {
            const field = document.createElement('div');
            const fieldLabel = document.createElement('label'), input = document.createElement('input');
            input.type = 'url'; input.id = '_keyOtherInput'; input.placeholder = schema.kvKey.placeholder || 'https://';
            fieldLabel.htmlFor = input.id; fieldLabel.textContent = 'Service address';
            const feedback = document.createElement('p'); feedback.className = 'error-message'; feedback.hidden = true;
            field.append(fieldLabel, input, feedback);
            const use = close => {
                if (generation !== mounted) { close(); return; }
                const origin = serviceOriginFromInput(input.value);
                if (!origin) { feedback.textContent = "Enter the service's address only, for example " + (schema.kvKey.placeholder || 'https://service.example.org') + '.'; feedback.hidden = false; return; }
                addOption(origin, origin); select.value = origin; markDirty(); close();
            };
            const dialog = window.CList.ui.buildDialogModal('Use another service', field, [
                { label: 'Cancel', secondary: true, onClick: close => close() },
                { label: 'Use this service', onClick: use },
            ], { stacked: true });
            input.onkeydown = event => { if (event.key === 'Enter') { event.preventDefault(); use(dialog.close); } };
            input.focus();
        };
        row.append(label, select, other);
        const offer = entries => {
            for (const entry of entries) addOption(entry.origin, `${entry.origin} (listed by ${entry.hostName})`);
        };
        return { row, offer };
    }

    const markDirty = () => { dirty = true; revision++; authorization.changed(); };
    root.querySelector('#addKvForm').addEventListener('input', markDirty);
    root.querySelector('#addKvForm').addEventListener('change', markDirty);
    return { build, read, isDirty: () => dirty, setDirty: value => { dirty = value; } };
}


// Move the existing account panel, preserving form/controller ownership and drafts.
function createAccountModalView(root, close) {
    let placeholder = null, modal = null, helpPanel = null;
    return {
        current: () => !placeholder || placeholder.isConnected,
        open(content, title, {type, newAccount=false, force=false}={}) {
            if (!force && (root.closest('#generic-modal') || root.closest('#generic-modal-stacked'))) return;
            placeholder = document.createElement('div');
            root.parentNode.insertBefore(placeholder, root);
            const list = root.querySelector('#kvList'), header = root.querySelector('#add-account-header');
            list.style.display = 'none'; header.style.display = 'none';
            root.appendChild(content);
            root.classList.remove('kvcontainer');
            const sections=[{label:'Account',icon:'account_circle',content}];
            if (type && !newAccount) sections.push({label:'New '+(window.CList.serviceCatalog?.getAccountType(type)?.label || type)+' Account',icon:'person_add',content,onSelect:()=>{
                if (!root.isConnected) return;
                const source=document.createElement('div');source.hidden=true;root.appendChild(source);
                const panel=kvstoreAccountsPanel({initialType:type,separateModal:true,onSaved:()=>source.remove(),onCancel:()=>source.remove()});
                source.appendChild(panel);
            }});
            helpPanel=createAccountHelpView(type,content,newAccount);root.appendChild(helpPanel);
            sections.push({label:'Help',icon:'help_outline',content:helpPanel});
            const nested=!!document.getElementById('generic-modal');
            const show=nested?showStackedModal:showModal;
            show(root, {wide:true,title,sections,
                onClose: () => {
                    Promise.resolve().then(close).catch(error => {
                        console.error('[Account dialog]',error);
                        showStatusMessage('Could not close account form: '+error.message);
                    });
                    return false;
                }});
            modal = root.closest('#generic-modal-stacked') || root.closest('#generic-modal');
        },
        restore() {
            if (!placeholder) return;
            if (placeholder.isConnected) placeholder.replaceWith(root); else root.remove();
            placeholder = null;
            helpPanel?.remove(); helpPanel=null;
            root.classList.add('kvcontainer');
            modal?.remove(); modal = null;
        }
    };
}


// Service modules own help text. This view only renders the registered definitions.
function createAccountHelpView(type, content, newAccount=false) {
    const help=document.createElement('div');
    help.className='account-help-content';
    const definition=window.CList.schemas[type]?.accountHelp;
    if (!definition) return help;
    if (definition.intro) {
        const intro=document.createElement('p');intro.textContent=definition.intro;help.appendChild(intro);
        if(definition.introAction?.action==='exportAccountData'){
            const action=definition.introAction,link=document.createElement('a'),feedback=document.createElement('p');
            link.href='#';link.textContent=action.label;feedback.hidden=true;feedback.setAttribute('role','status');
            const suffix=document.createElement('span');suffix.textContent=action.suffix;intro.append(link,suffix);
            help.appendChild(feedback);bindAccountHelpExport(link,help,feedback);
        }
    }
    if (newAccount && definition.onboarding) help.appendChild(createAccountOnboardingView(definition.onboarding, accountGuideServerSuggestions(type)));
    for (const item of [...definition.fields, ...(newAccount?definition.create:definition.edit)]) {
        const p=document.createElement('p'),strong=document.createElement('strong');strong.textContent=item.label+': ';
        const text=document.createElement('span');text.textContent=item.text;p.append(strong,text);help.appendChild(p);
    }
    return help;
}

// Reuse the Options export workflow on demand without replacing the account dialog.
function bindAccountHelpExport(link,help,feedback){
    let loading=false,transfer;
    const report=(text,_choices,error=false)=>{feedback.textContent=text;feedback.className=error?'error-message':'feed-status-message';feedback.hidden=!text;};
    link.onclick=async event=>{
        event.preventDefault();
        if(loading||!help.isConnected||help.hidden)return;
        loading=true;
        try{
            if(!transfer){
                const source=captureOAuthIssuerSource();
                const current=()=>help.isConnected&&!help.hidden&&currentOAuthIssuerSource(source);
                const ready=await window.CList.startup.ensureGroups(['personal-options','password-confirmation'],current,{partial:true});
                if(!current())return;
                if(!ready)throw Error('Account export tools could not be loaded. Please try again.');
                const deps=personalOptionsTransferDependencies(),confirm=deps.confirm;
                deps.confirm=(message,callback,opts)=>confirm(message,callback,{...opts,preserveDialog:true});
                transfer=createPersonalOptionsTransfer(current,{report},deps);
            }
            transfer.export();
        }catch(error){console.error('[Account Help export]',error);report(error.message,[],true);}
        finally{loading=false;}
    };
}


// URL preparation is local only. Visiting a service always requires a link click.
function normalizeAccountGuideInstance(value) {
    const text=value.trim();
    if (!text) throw new Error('Enter the instance or server URL first.');
    const url=new URL(/^[a-z][a-z0-9+.-]*:/i.test(text)?text:'https://'+text);
    if (!['https:','http:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) throw new Error('Use an HTTP or HTTPS server URL without credentials, a query or a fragment.');
    if (!url.pathname.endsWith('/')) url.pathname+='/';
    return url.href;
}
function resolveAccountGuideLink(link, instance) {
    const base=link.path!==undefined?normalizeAccountGuideInstance(instance):null;
    const url=base?new URL(link.path,base):new URL(link.url);
    if (!['https:','http:'].includes(url.protocol) || url.username || url.password) throw new Error('This service link is not a valid web address.');
    if (base && url.origin!==new URL(base).origin) throw new Error('This service link must stay on the selected instance.');
    return url.href;
}
// Suggests this server's own address for the type (its catalogue defaultsKey, set in
// Admin → KVStore) instead of a fixed host in the schema; none when that address is blank.
function accountGuideServerSuggestions(type) {
    const key=window.CList.serviceCatalog?.getAccountType?.(type)?.defaultsKey;
    const url=key?String(window.CList.defaults?.[key]??'').trim():'';
    return url?[{label:url,value:url}]:[];
}
window.accountGuideServerSuggestions = accountGuideServerSuggestions;
let _accountGuideSequence=0;
function createAccountOnboardingView(definition, serverSuggestions=[]) {
    const root=document.createElement('div'),targets=[];
    const copy=text=>text.replaceAll('{appOrigin}',typeof location==='undefined'?'this CList origin':location.origin);
    const stage=value=>{
        const section=document.createElement('section'),heading=document.createElement('p'),label=document.createElement('strong'),text=document.createElement('p'),links=document.createElement('div');
        label.textContent=value.label;heading.appendChild(label);text.textContent=copy(value.text);section.append(heading,text,links);root.appendChild(section);
        targets.push({links,definitions:value.links});
        if (value.steps?.length) {
            const list=document.createElement('ol');section.appendChild(list);
            for (const step of value.steps) {
                const item=document.createElement('li'),text=document.createElement('p'),links=document.createElement('div');text.textContent=copy(step.text);item.append(text,links);list.appendChild(item);
                targets.push({links,definitions:step.links||[]});
            }
        }
        return section;
    };
    const create=stage(definition.create);
    let input,feedback;
    const clear=()=>targets.forEach(target=>target.links.replaceChildren());
    const renderLinks=instance=>{
        // Resolve all destinations before making any button available.
        const resolved=targets.map(target=>target.definitions.map(link=>({...link,url:resolveAccountGuideLink(link,instance)})));
        clear();
        targets.forEach((target,index)=>resolved[index].forEach(link=>{
            const button=document.createElement('a');button.className='btn-small btn-interior';button.textContent=link.label;button.href=link.url;button.target='_blank';button.rel='noopener noreferrer';target.links.appendChild(button);
        }));
    };
    let use;
    if (definition.instance) {
        const field=document.createElement('div'),label=document.createElement('label');input=document.createElement('input');
        input.type='text';input.inputMode='url';input.id='account-guide-instance-'+(++_accountGuideSequence);input.placeholder=definition.instance.placeholder;label.htmlFor=input.id;label.textContent=definition.instance.label;
        field.append(label,input);
        const suggestions=[...serverSuggestions,...(definition.instance.suggestions||[]).filter(entry=>!serverSuggestions.some(own=>own.value===entry.value))];
        if (suggestions.length) {
            const choices=document.createElement('datalist');choices.id=input.id+'-suggestions';input.setAttribute('list',choices.id);
            for (const suggestion of suggestions) {const option=document.createElement('option');option.value=suggestion.value;option.label=suggestion.label;choices.appendChild(option);}field.appendChild(choices);
        }
        use=document.createElement('button');use.type='button';use.className='btn-small btn-interior';use.textContent='Use this instance';
        feedback=document.createElement('p');feedback.hidden=true;feedback.setAttribute('role','status');
        use.onclick=()=>{
            if (!root.isConnected) return;
            try {renderLinks(normalizeAccountGuideInstance(input.value));feedback.textContent='';feedback.hidden=true;}
            catch(error){console.error('[Account setup guide]',error);clear();feedback.className='error-message';feedback.textContent=error.message;feedback.hidden=false;}
        };
        input.oninput=()=>{clear();feedback.textContent='';feedback.hidden=true;};
        input.onkeydown=event=>{if(event.key==='Enter'){event.preventDefault();use.click();}};
        field.append(use,feedback);create.insertBefore(field,targets[0].links);
    }
    stage(definition.connect);
    if (!definition.instance) {
        try {renderLinks();}catch(error){console.error('[Account setup guide]',error);const message=document.createElement('p');message.className='error-message';message.textContent=error.message;root.appendChild(message);}
    }
    return root;
}
