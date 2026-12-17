const test=require('node:test'),assert=require('node:assert/strict');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
async function fixture(){
 const {createKeyedPartList}=await import('../js/editors/shared/keyed-part-list.js');
 const document=menuShellDocument(),container=document.createElement('div');document.body.append(container);
 const calls=[],focus=[],released=[];
 const controller=createKeyedPartList({container,
  createRow(item,{isCurrent}){
   const element=document.createElement('section'),button=document.createElement('button');element.append(button);
   button.onclick=()=>{if(isCurrent())calls.push(item.id);};button.focus=()=>focus.push(item.id);
   return {element,button,focusTarget:button};
  },updateRow:(row,item)=>{row.button.textContent=item.label;},destroyRow:row=>released.push(row.button.textContent)
 });
 return {document,container,calls,focus,released,controller};
}
test('keyed rows retain identity through rename/reorder and display text literally',async()=>{
 const f=await fixture();f.controller.sync([{id:'a',label:'<main>'},{id:'b',label:'Chapter'}]);
 const a=f.container.children[0],b=f.container.children[1];
 f.controller.sync([{id:'b',label:'Renamed'},{id:'a',label:'<main>'}]);
 assert.equal(f.container.children[0],b);assert.equal(f.container.children[1],a);assert.equal(b.textContent,'Renamed');
 assert.equal(a.querySelector('button').textContent,'<main>');assert.equal(f.controller.focus('b'),true);assert.deepEqual(f.focus,['b']);
});
test('removed and replacement rows reject stale handlers even when ID is reused',async()=>{
 const f=await fixture();f.controller.sync([{id:'a',label:'Old'}]);const old=f.container.children[0].querySelector('button');
 f.controller.sync([]);old.onclick();assert.deepEqual(f.calls,[]);assert.deepEqual(f.released,['Old']);
 f.controller.sync([{id:'a',label:'New'}]);old.onclick();f.container.children[0].querySelector('button').onclick();assert.deepEqual(f.calls,['a']);
 f.controller.destroy();assert.equal(f.container.children.length,0);assert.equal(f.controller.sync([{id:'b',label:'Late'}]),false);assert.equal(f.controller.focus('a'),false);
});
test('duplicate IDs fail before replacing existing rows',async()=>{
 const f=await fixture();f.controller.sync([{id:'a',label:'Keep'}]);const original=f.container.children[0];
 assert.throws(()=>f.controller.sync([{id:'b',label:'x'},{id:'b',label:'y'}]),/unique/);assert.equal(f.container.children[0],original);assert.deepEqual(f.released,[]);
});
test('Slides outline retired controls cannot activate a removed slide',async()=>{
 const {mountSlideViews}=await import('../slides/clist-slides-poc/src/slide-views.js');
 const document=menuShellDocument(),root=document.createElement('div'),tools=document.createElement('div'),workspace=document.createElement('div'),list=document.createElement('div');
 root.ownerDocument=document;tools.className='tools';workspace.className='workspace';list.setAttribute('data-control','slide-list');workspace.append(list);root.append(tools,workspace);document.body.append(root);
 let slides=[{id:'a',text:'A',active:true}],selected=[];const view=mountSlideViews({root,getSlides:()=>slides,selectSlide:id=>selected.push(id)});
 view.setMode('outline');const old=root.querySelector('.slide-outline').querySelector('button');slides=[{id:'b',text:'B',active:true}];view.refresh();old.dispatch('click');assert.deepEqual(selected,[]);view.destroy();
});
