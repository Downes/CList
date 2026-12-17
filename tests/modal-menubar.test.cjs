const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
test('wide modal shares pane command chrome, preserves content and closes only its own surface',()=>{
    const document=menuShellDocument(),context=vm.createContext({document,console,MutationObserver:class{observe(){}disconnect(){}},showStatusMessage(){}});
    const source=fs.readFileSync('js/core/interface.js','utf8');
    vm.runInContext(source.slice(source.indexOf('function createModalShell('),source.indexOf('function closeStackedModal(')),context);
    const content=document.createElement('div'),heading=document.createElement('h2');heading.textContent='Share document';content.appendChild(heading);
    let closed=0;context.showModal(content,{wide:true,onClose(){closed++;}});
    const modal=document.getElementById('generic-modal'),bar=modal.querySelector('.modal-command');
    assert.ok(bar.classList.contains('command'));assert.equal(bar.querySelector('h2').textContent,'Share document');
    assert.ok(heading.classList.contains('modal-source-title'));assert.equal(content.parentNode.className,'modal-body');
    const close=bar.querySelector('button');assert.equal(close.title,'Close');assert.equal(modal.querySelectorAll('button').length,1);
    context.showStackedModal(document.createElement('div'),{wide:true,title:'Second'});
    document.getElementById('generic-modal-stacked').querySelector('button').onclick();assert.ok(modal.isConnected);
    close.onclick();close.onclick();assert.equal(closed,1);assert.equal(modal.isConnected,false);
    context.showModal('Small',{hideDefaultClose:true});assert.equal(document.getElementById('generic-modal').querySelectorAll('button').length,0);
});

test('modal sections preserve input nodes and expire replaced navigation',()=>{
    const document=menuShellDocument(),context=vm.createContext({document,console,MutationObserver:class{observe(){}disconnect(){}},showStatusMessage(){}});
    const source=fs.readFileSync('js/core/interface.js','utf8');
    vm.runInContext(source.slice(source.indexOf('function createModalShell('),source.indexOf('function closeStackedModal(')),context);
    const root=document.createElement('div'),first=document.createElement('section'),second=document.createElement('section'),input=document.createElement('input');
    input.value='Unfinished draft';first.appendChild(input);root.append(first,second);
    context.showModal(root,{wide:true,title:'Settings',sections:[{label:'First',content:first},{label:'Second',content:second}]});
    const modal=document.getElementById('generic-modal'),nav=modal.querySelector('nav'),buttons=nav.querySelectorAll('button');
    assert.ok(nav.classList.contains('account-list'));assert.equal(buttons[0].className,'btn-small account-button');
    assert.equal(buttons[0].children[0].className,'material-icons');assert.equal(buttons[0].children[1].textContent,'First');
    assert.equal(first.hidden,false);assert.equal(second.hidden,true);
    buttons[1].onclick();assert.equal(buttons[1].className,'btn-small account-button');assert.equal(first.hidden,true);assert.equal(second.hidden,false);assert.equal(buttons[1].getAttribute('aria-pressed'),'true');
    buttons[0].onclick();assert.equal(input.value,'Unfinished draft');assert.equal(input.parentNode,first);
    context.showModal(document.createElement('div'),{wide:true,title:'Replacement'});
    buttons[1].onclick();assert.equal(first.hidden,false);assert.equal(second.hidden,true);
});
