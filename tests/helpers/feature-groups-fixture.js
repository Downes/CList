// Shared Node/browser cases; script delivery is synthetic unless the page says otherwise.
function featureGroupGate() {let resolve;const promise=new Promise(done=>{resolve=done;});return {promise,resolve};}
function featureGroupDefinitions() {
    return [{id:'shared',requires:[],scripts:['shared.js']},
        {id:'reader',requires:['shared'],scripts:['reader.js']},
        {id:'writer',requires:['shared'],scripts:['writer.js']}];
}
const featureGroupCases = [
    ['dependencies precede consumers and shared files occur once',async check=>{
        const plan=createFeaturePlan([{id:'main',requires:['base'],scripts:['shared.js','main.js']},
            {id:'base',requires:[],scripts:['base.js','shared.js']}]);
        check(plan.resolve(['main']).scripts.join(',')==='base.js,shared.js,main.js','Dependency order and file deduplication');
        check(plan.resolve([]).scripts.length===0,'An empty selection loads nothing');
        check(plan.scripts.join(',')==='base.js,shared.js,main.js','Eager all uses dependency order');
    }],
    ['invalid graphs fail before any script delivery',async check=>{
        const invalid=[
            [{id:'a',requires:['missing'],scripts:['a.js']}],
            [{id:'a',requires:['b'],scripts:['a.js']},{id:'b',requires:['a'],scripts:['b.js']}],
            [{id:'a',requires:[],scripts:[]},{id:'a',requires:[],scripts:[]}],
            [{id:'a',requires:[],scripts:['a.js?v=1','a.js?v=2']}],
            [{id:'a',requires:[],scripts:['https://outside.invalid/a.js']}],
            [{id:'a',requires:[],scripts:['../a.js']}],
            [{id:'a',requires:[],scripts:null}]
        ];
        let calls=0;
        for(const groups of invalid) {
            let error;try{createFeatureLoader(groups,{loadScript:async()=>{calls++;}});}catch(caught){error=caught;}
            check(!!error?.reloadRequired,'Invalid graph requires correction/reload');
        }
        check(calls===0,'No delivery before validation');
    }],
    ['same pending selection shares a promise and successful files are never replayed',async check=>{
        const gate=featureGroupGate(),calls=[];
        const loader=createFeatureLoader(featureGroupDefinitions(),{loadScript:async url=>{calls.push(url);await gate.promise;}});
        const first=loader.loadGroups(['reader']),second=loader.loadGroups(['reader']);
        check(first===second,'Identical in-flight request shared');
        gate.resolve();await first;await loader.loadGroups(['reader']);
        check(calls.join(',')==='shared.js,reader.js','Already loaded files skipped');
        check(loader.loadedCount()===2 && loader.total===3,'Progress counts distinct scripts');
    }],
    ['overlapping requests serialize without loading shared dependencies twice',async check=>{
        const calls=[];let active=0,max=0;
        const loader=createFeatureLoader(featureGroupDefinitions(),{loadScript:async url=>{
            active++;max=Math.max(max,active);calls.push(url);await Promise.resolve();active--;
        }});
        await Promise.all([loader.loadGroups(['reader']),loader.loadGroups(['writer'])]);
        check(calls.join(',')==='shared.js,reader.js,writer.js','Shared dependency loaded once');
        check(max===1,'Classic scripts delivered serially');
    }],
    ['retry after download failure retains completed files and clears rejected pending work',async check=>{
        const calls=[];let fail=true;
        const loader=createFeatureLoader(featureGroupDefinitions(),{loadScript:async url=>{
            calls.push(url);if(url==='reader.js'&&fail)throw new Error('download failed');
        }});
        let failed=false;try{await loader.loadGroups(['reader']);}catch{failed=true;}
        check(failed && loader.loadedCount()===1,'Caller sees failure; successful dependency retained');
        fail=false;await loader.loadGroups(['reader']);
        check(calls.join(',')==='shared.js,reader.js,reader.js','Retry only redelivers failed download');
    }],
    ['unsafe evaluation or timeout blocks queued and subsequent script deliveries',async check=>{
        for(const reason of ['evaluation','timeout']) {
            const gate=featureGroupGate(),calls=[],error=new Error(reason);error.reloadRequired=true;
            const loader=createFeatureLoader(featureGroupDefinitions(),{loadScript:async url=>{
                calls.push(url);await gate.promise;throw error;
            }});
            const first=loader.loadGroups(['reader']),queued=loader.loadGroups(['writer']);
            // Attach both rejections before releasing the failed script.
            const results=Promise.allSettled([first,queued]);gate.resolve();
            const settled=await results;
            check(settled.every(result=>result.status==='rejected'&&result.reason===error),'Unsafe error reaches every queued caller');
            let later;try{await loader.loadAll();}catch(caught){later=caught;}
            check(later===error && calls.length===1,'Loader remains unsafe until page reload');
        }
    }],
    ['an unknown requested group rejects without poisoning a valid loader',async check=>{
        const calls=[],loader=createFeatureLoader(featureGroupDefinitions(),{loadScript:async url=>calls.push(url)});
        let failed=false;try{await loader.loadGroups(['unknown']);}catch{failed=true;}
        check(failed && calls.length===0,'Unknown selection has no script effects');
        await loader.loadGroups(['writer']);
        check(calls.join(',')==='shared.js,writer.js','Valid selection can still load');
    }],
    ['metadata is captured and progress is reported once per loaded script',async check=>{
        const groups=featureGroupDefinitions(),progress=[];
        const loader=createFeatureLoader(groups,{loadScript:async()=>{},onLoaded:(url,count)=>progress.push([url,count])});
        groups[0].scripts[0]='changed.js';groups[1].requires.push('missing');
        await loader.loadAll();await loader.loadAll();
        check(progress.map(row=>row[0]).join(',')==='shared.js,reader.js,writer.js','Captured definition unaffected by later edits');
        check(progress.map(row=>row[1]).join(',')==='1,2,3','Progress is once per accepted script');
    }],
    ['a retryable failed request does not strand an independent queued request',async check=>{
        const calls=[];
        const loader=createFeatureLoader([{id:'a',requires:[],scripts:['a.js']},{id:'b',requires:[],scripts:['b.js']}],{
            loadScript:async url=>{calls.push(url);if(url==='a.js')throw new Error('download failed');}
        });
        const results=await Promise.allSettled([loader.loadGroups(['a']),loader.loadGroups(['b'])]);
        check(results[0].status==='rejected'&&results[1].status==='fulfilled','Independent queue continues');
        check(calls.join(',')==='a.js,b.js','Failed download does not replay or skip independent group');
    }],
    ['startup exposes malformed groups through its failure boundary without unlocking',async check=>{
        const calls=[];let startup,error,retry;
        startup=createAppStartup({groups:[{id:'broken',requires:['missing'],scripts:['a.js']}],
            state(){},lock:()=>calls.push('lock'),unlock:()=>calls.push('unlock'),mark(){},
            restoreSession(){startup.sessionKnown();return startup.whenFeaturesReady();},
            restoreLayout(){},paint:async()=>{},yield:async()=>{},loadScript:async()=>calls.push('script'),
            callbackError(caught){throw caught;},failure(caught,action){error=caught;retry=action;},complete:()=>calls.push('complete')});
        check(await startup.start()===false,'Startup reports failure');
        check(error?.reloadRequired && retry===null,'Invalid dependency configuration offers reload');
        check(calls.join(',')==='lock','No scripts, unlock or completion after malformed plan');
    }]
];
