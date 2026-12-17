// Pure transitions shared by Node and the user browser fixture. No DOM/service I/O.
export function partSelectionCases({reconcilePartSelection: reconcile, selectPart: select}) {
 const state=(activeId='b',selectedIds=['b'],anchorId=activeId)=>({activeId,selectedIds,anchorId});
 const ids=['a','b','c','d','e'];
 const same=(check,actual,expected,label)=>check(JSON.stringify(actual)===JSON.stringify(expected),label);
 return [
  ['remote removal reconciles selection without creating a replacement part',check=>{
   same(check,reconcile(['a','c'],state('b',['b','c'],'b')),state('a',['a'],'a'),'Missing active falls back to first valid part');
   same(check,reconcile(['a','c'],state('a',['a','b'],'b')),state('a',['a'],'a'),'Missing selected and anchor IDs removed');
   same(check,reconcile([],state()),state(null,[],null),'Empty document has explicit empty selection');
  }],
  ['external active change can explicitly reset multi-selection',check=>{
   same(check,reconcile(ids,state('d',['a','b'],'a'),{reset:true}),state('d',['d'],'d'),'Changed active resets selection and anchor');
   same(check,reconcile(ids,state('b',['d','b','d'],'a')),state('b',['b','d'],'a'),'Selection deduplicates in display order');
  }],
  ['plain and range selections preserve anchored selection behavior',check=>{
   same(check,select(ids,state(),'d'),state('d',['d'],'d'),'Plain click selects one part');
   same(check,select(ids,state(),'d',{range:true}),state('d',['b','c','d'],'b'),'Forward range');
   same(check,select(ids,state('d',['b','c','d'],'b'),'a',{range:true}),state('a',['a','b'],'b'),'Reverse range keeps original anchor');
   same(check,select(ids,state('e',['a','e'],'c'),'b',{range:true,additive:true}),state('b',['a','b','c','e'],'c'),'Additive range preserves disjoint selection');
  }],
  ['Ctrl/Cmd toggling preserves at least one selection and a valid active part',check=>{
   same(check,select(ids,state(),'d',{toggle:true}),state('d',['b','d'],'d'),'Toggle adds disjoint part');
   same(check,select(ids,state('d',['b','d']),'d',{toggle:true}),state('b',['b'],'d'),'Removing active chooses surviving selection');
   same(check,select(ids,state(),'b',{toggle:true}),state(),'Last selected part remains selected');
  }],
  ['single-selection mode is independent of multi-selection gestures',check=>{
   same(check,select(ids,state('b',['a','b'],'a'),'d',{multiple:false,range:true,toggle:true}),state('d',['d'],'d'),'Single selection ignores range/toggle');
   same(check,reconcile(ids,state('b',['a','b'],'a'),{multiple:false}),state(),'Single reconciliation retains only active');
  }],
  ['unknown targets and independent clients cannot alter document identity',check=>{
   same(check,select(ids,state(),'unknown'),state(),'Unknown part does not get selected');
   same(check,select([],state(),'unknown'),state(null,[],null),'Unknown part cannot create an empty document part');
   const left=state(),right=state('d');select(ids,left,'a');same(check,right,state('d'),'Other participant selection unaffected');
  }],
  ['input ownership and fresh returned arrays are preserved',check=>{
   const order=Object.freeze([...ids]),before=Object.freeze({activeId:'b',selectedIds:Object.freeze(['b']),anchorId:'b'});
   const next=select(order,before,'c');next.selectedIds.push('d');
   same(check,before,state(),'Input state untouched');same(check,order,ids,'Input order untouched');
   const empty=reconcile([],before);empty.selectedIds.push('local');same(check,reconcile([],before),state(null,[],null),'No shared mutable return arrays');
  }],
 ];
}
