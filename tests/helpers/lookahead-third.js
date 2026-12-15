if(window.CList.state.lookaheadEffects.join(',')!=='first,second')throw Error('Second script must execute before third.');
window.CList.state.lookaheadEffects.push('third');
