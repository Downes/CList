const {scriptPath}=require('./script-paths.cjs');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = name => fs.readFileSync(path.resolve(__dirname, '../..', scriptPath(name)), 'utf8');

// Small DOM fixture for account navigation and forms, not a rendering engine.
class Element {
    constructor(tagName = 'div') {
        this.tagName = tagName; this.children = []; this.parentNode = null;
        this.style = {}; this.dataset = {}; this.listeners = {}; this.value = '';
        this.disabled = false; this.isConnected = true;
    }
    get classList() {
        if(this._classList)return this._classList;
        const contains=name=>(this.className||'').split(' ').includes(name);
        const add=(...names)=>{this.className=[...new Set((this.className||'').split(' ').filter(Boolean).concat(names))].join(' ');};
        const remove=(...names)=>{this.className=(this.className||'').split(' ').filter(value=>!names.includes(value)).join(' ');};
        return {contains,add,remove,toggle:(name,force)=>{const enabled=force===undefined?!contains(name):force;enabled?add(name):remove(name);return enabled;}};
    }
    set classList(value) { this._classList=value; }
    closest(selector) { for (let node=this;node;node=node.parentNode) if(selector.startsWith('#') && node.id===selector.slice(1))return node;return null; }
    replaceWith(node) { const parent=this.parentNode;if(parent){parent.insertBefore(node,this);this.remove();} }
    appendChild(child) { child.remove(); child.parentNode = this; this.children.push(child); return child; }
    replaceChildren(...children) { for(const child of [...this.children])child.remove(); this.text="";this.append(...children); }
    append(...children) { children.forEach(child => this.appendChild(child)); }
    remove() {
        if (this.parentNode) this.parentNode.children = this.parentNode.children.filter(child => child !== this);
        this.parentNode = null;
    }
    insertBefore(child, reference) {
        child.remove(); child.parentNode = this;
        const index = this.children.indexOf(reference);
        if (index < 0) this.children.push(child); else this.children.splice(index, 0, child);
    }
    get nextSibling() {
        return this.parentNode?.children[this.parentNode.children.indexOf(this) + 1] || null;
    }
    set textContent(text) { this.text = String(text); this.children = []; }
    get textContent() { return (this.text || '') + this.children.map(child => child.textContent).join(''); }
    set innerHTML(html) {
        this.children.forEach(child => { child.parentNode = null; });
        this.children = []; this.text = ''; const stack = [this];
        for (const match of html.matchAll(/<\/?([\w-]+)\b([^>]*)>|([^<]+)/g)) {
            if (!match[1]) { stack.at(-1).text = (stack.at(-1).text || '') + match[3]; continue; }
            if (match[0].startsWith('</')) { if (stack.length > 1) stack.pop(); continue; }
            const node = new Element(match[1]);
            for (const attribute of match[2].matchAll(/([\w-]+)="([^"]*)"/g)) {
                const [, key, value] = attribute;
                if (key === 'class') node.className = value;
                else if (key === 'style') value.split(';').forEach(part => {
                    const [name, content] = part.split(':'); if (name) node.style[name.trim()] = content?.trim();
                });
                else if (key.startsWith('data-')) node.dataset[key.slice(5)] = value;
                else node[key] = value;
            }
            stack.at(-1).appendChild(node);
            if (!['input', 'br', 'hr', 'img'].includes(node.tagName)) stack.push(node);
        }
    }
    querySelectorAll(selector) {
        const selectors = selector.split(','); const found = [];
        const matches = node => selectors.some(selector => selector.startsWith('#')
            ? node.id === selector.slice(1) : selector.startsWith('.')
                ? (node.className || '').split(' ').includes(selector.slice(1)) : node.tagName === selector);
        function visit(node) { for (const child of node.children) { if (matches(child)) found.push(child); visit(child); } }
        visit(this); return found;
    }
    querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
    setAttribute(key, value) { this[key] = value; }
    getAttribute(key) { return this[key]; }
    addEventListener(name, fn) { this.listeners[name] = fn; }
    dispatch(name) { this.listeners[name]?.(); this.parentNode?.dispatch(name); }
    click() { return this.disabled ? undefined : this.onclick?.({ preventDefault() {} }); }
    focus() {}
    scrollIntoView() {}
}

function fixture({ panel = false } = {}) {
    const records = new Map(), writes = [], errors = [], messages = [], refreshErrors = [], history = [];
    let failList = false, failWrite = false;
    const cList = {
        config: { flaskSiteUrl: 'https://kv.test' }, keys: { SERVICE_TYPE_PREFERENCES:'clist:service-type-preferences', ACCESS_TOKEN: 'access_token', USERNAME: 'username' },
        state: { username: 'stephen' }, schemas: {}, accountHooks: {}, accounts: [],
        storage: { kv: {
            list: async () => { if (failList) throw Error('refresh offline'); return [...records].map(([key, value]) => ({ key, value })); },
            put: async (key, value) => { if (failWrite) throw Error('write offline'); writes.push(['put', key]); records.set(key, value); },
            remove: async key => { if (failWrite) throw Error('delete offline'); writes.push(['remove', key]); records.delete(key); },
        } },
    };
    const body=new Element('body'), modals=[];
    const sandbox = {
        window: { CList: cList }, console: { error() {}, log() {}, warn() {} }, structuredClone, URL,
        getSiteSpecificCookie: () => 'token', getEncKey: async () => 'key',
        encryptWithKey: async (key, data) => 'encrypted:' + data,
        decryptWithKey: async (key, data) => { if (!data.startsWith('encrypted:')) throw Error('bad ciphertext'); return data.slice(10); },
        parseAccountValue: record => { try { return JSON.parse(record.value); } catch { return null; } },
        fetch: async () => { throw Error('unexpected network request'); },
    };
    if (panel) Object.assign(sandbox, {
        document: { body, getElementById: id => body.querySelector('#'+id), createElement: tag => new Element(tag) },
        showModal: (content, options) => { const modal=new Element();modal.id='generic-modal';modal.options=options;modal.appendChild(content);body.appendChild(modal);modals.push(modal); },
        history: { pushState: value => history.push(value) }, confirm: () => true,
        showErrorModal: (message, options) => errors.push({ message, ...options }),
        showStatusMessage: message => messages.push(message),
        showServiceError: (container, title, message) => {
            refreshErrors.push({ title, message }); const node = new Element(); node.textContent = message; container.appendChild(node);
        },
        populatePostOptions() {}, populateReadAccountList() {}, updateUIVisibility() {},
    });
    if(panel)sandbox.showStackedModal=(content,options)=>{const modal=new Element();modal.id='generic-modal-stacked';modal.options=options;modal.appendChild(content);body.appendChild(modal);modals.push(modal);};
    const ctx = vm.createContext(sandbox);
    const load = name => vm.runInContext(source(name), ctx, { filename: name });
    load('service-catalog.js');
    load('service-preferences-state.js'); load('service-preferences-workflow.js'); load('account-state.js');
    if (panel) { load('oauth_callback.js'); load('account-reauthorization.js'); load('account-form.js'); load('account-panel.js'); }
    if(panel){const create=ctx.kvstoreAccountsPanel;ctx.kvstoreAccountsPanel=options=>{const root=create(options);body.appendChild(root);return root;};}
    const session = { storeUrl: cList.config.flaskSiteUrl, token: 'token', encKey: 'key' };
    const add = (key, data) => records.set(key, 'encrypted:' + JSON.stringify(data));
    const flush = () => new Promise(resolve => setImmediate(resolve));
    const schema = type => {
        if (!cList.serviceCatalog.getAccountType(type)) cList.serviceCatalog.registerAccountType({type, label: type, icon: 'account_circle'});
        return cList.schemas[type] = {
            type, instanceFromKey: true, kvKey: { label: 'Account' },
            fields: [{ key: 'title', label: 'Title', editable: true },
                { key: 'id', label: 'Token', inputType: 'oauth', editable: false },
                { key: 'permissions', label: 'Permissions', editable: true, default: 'rw' }],
        };
    };
    return { ctx, body, modals, cList, records, writes, errors, messages, refreshErrors, history, session, add, load, flush, schema,
        failList: value => { failList = value; }, failWrite: value => { failWrite = value; } };
}

module.exports = { fixture, Element, source };
