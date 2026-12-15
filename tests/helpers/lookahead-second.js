if(window.CList.state.lookaheadEffects.join(',')!=='first')throw Error('First script must execute before second.');
window.CList.state.lookaheadEffects.push('second');
