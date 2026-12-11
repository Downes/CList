// Shared readiness controller with mocked script delivery and Chat implementation.
function chatMenuFixture(){
    let handler=null,epoch=0,opens=0;const pending=[],errors=[],session={owned:true};
    const create=()=>({open(){if(this!==handler)throw Error('Lost handler binding');opens++;return session;}});
    const controller=createChatMenuEntry({handler:()=>handler,capture:()=>{const captured=epoch;return()=>captured===epoch;},
        prepare:current=>new Promise((resolve,reject)=>pending.push({current,resolve,reject})),error:error=>errors.push(error.message)});
    return{controller,pending,errors,session,opens:()=>opens,ready:()=>handler=create(),change:()=>epoch++};
}
const chatEntryCases=[
    ['loaded menu handler keeps synchronous result and binding',async check=>{
        const f=chatMenuFixture();f.ready();check(f.controller.open()===f.session,'ready session returned synchronously');
        check(f.pending.length===0&&f.opens()===1,'no loading or duplicate initialization');
    }],
    ['missing implementation coalesces menu readiness and opens once',async check=>{
        const f=chatMenuFixture(),first=f.controller.open(),second=f.controller.open();
        check(first===second,'pending callers share preparation');await Promise.resolve();
        check(f.pending.length===1&&f.opens()===0,'no session before registration');
        f.ready();f.pending[0].resolve(true);check(await first===f.session,'registered implementation owns opening');
        check(f.opens()===1,'one opening after shared readiness');
    }],
    ['expired caller cannot initialize after script completion',async check=>{
        const f=chatMenuFixture(),pending=f.controller.open();await Promise.resolve();f.change();f.ready();f.pending[0].resolve(true);await pending;
        check(f.opens()===0&&f.errors.length===0,'no old initialization or feedback');
        check(f.controller.open()===f.session,'new explicit action can use installed handler');
    }],
    ['download failure and absent registration allow explicit retry only',async check=>{
        const f=chatMenuFixture();let pending=f.controller.open();await Promise.resolve();f.pending[0].reject(Error('download failed'));await pending;
        check(f.errors[0]==='download failed'&&f.opens()===0,'visible failure without opening');
        pending=f.controller.open();await Promise.resolve();f.pending[1].resolve(true);await pending;
        check(f.errors[1].includes('could not be prepared'),'missing registration is visible');
        pending=f.controller.open();await Promise.resolve();f.ready();f.pending[2].resolve(true);await pending;
        check(f.opens()===1&&f.pending.length===3,'explicit retry opens without automatic replay');
    }],
    ['stale failure cannot replace current preparation feedback',async check=>{
        const f=chatMenuFixture(),first=f.controller.open();await Promise.resolve();f.change();const second=f.controller.open();await Promise.resolve();
        f.pending[0].reject(Error('obsolete'));await first;f.ready();f.pending[1].resolve(true);await second;
        check(f.errors.length===0&&f.opens()===1,'new caller owns result');
    }],
];
