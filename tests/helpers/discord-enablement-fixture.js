// Shared core preferences/guards with real Discord boundaries; all effects mocked.
async function enabledDiscordFixture() {
    const f=discordSetupFixture();window.CList.startup=null;
    globalThis.removeHtml=value=>String(value);await f.ready;return f;
}
async function discordEnableError(operation) { try {await operation();return null;} catch(error){return error;} }
const discordEnablementCases=[
    ['Discord switch uses shared storage, authorization and account-choice algorithms',async check=>{
        const f=await serviceSettingsFixture();
        f.records.set('discord','test:'+JSON.stringify({type:'Discord',permissions:'rw',title:'Discord',channel:'original'}));
        f.C.accounts=await loadAccountRecords({storeUrl:f.C.config.flaskSiteUrl,token:'token-a',encKey:'key'});
        const guard=f.C.serviceAccess.capture('Discord');check(!!f.button('Discord'),'Core settings discover Discord');
        await f.click('Discord');
        check(f.saved().disabledTypes.includes('Discord')&&!guard.current(),'Core encrypted flag and operation guard updated');
        check(f.C.accounts.length===2&&availableServiceAccounts(f.C.accounts).every(row=>JSON.parse(row.value).type!=='Discord'),'Records retained, action choices filtered');
        await f.click('Discord');check(f.writes.length===2&&f.C.serviceAccess.capture('Discord').current()&&!guard.current(),'Core re-enable requires a fresh operation');f.dispose();
    }],
    ['disabled direct bridge boundaries reject before transport',async check=>{
        const f=await enabledDiscordFixture();f.enable(false);let calls=0,accepted=0;
        const fetcher=async()=>{calls++;throw Error('Unexpected request');};
        globalThis.fetch=fetcher;
        const operations=[()=>window.CList.publishers.Discord.publish({channel:'channel'},'','text'),
            ()=>requestDiscordMessages('channel',{},null,fetcher),()=>readDiscordSetupChannels({},fetcher),
            ()=>readDiscordAdminChannels('bot',fetcher),
            ()=>writeDiscordAdminChannel('create','bot',{guild_id:'guild',name:'name'},fetcher,()=>accepted++)];
        for(const run of operations){const error=await discordEnableError(run);check(error?.code==='ServiceUseExpired'&&error.definite===true,'Definite pre-dispatch rejection');}
        check(calls===0&&accepted===0,'No service request or accepted receipt');f.dispose();
    }],
    ['shared publisher caller guard blocks a retired captured publication',async check=>{
        const f=await enabledDiscordFixture(),guard=window.CList.serviceAccess.capture('Discord');let calls=0;
        f.enable(false);f.enable(true);globalThis.fetch=async()=>{calls++;throw Error('Unexpected request');};
        const error=await discordEnableError(()=>window.CList.publishers.Discord.publish({channel:'original'},'','text',[],{assertCurrent:guard.assert}));
        check(error?.code==='ServiceUseExpired'&&calls===0,'Original workflow guard remains expired after re-enable');f.dispose();
    }],
    ['an accepted Discord post remains recorded after disablement',async check=>{
        const f=await enabledDiscordFixture(),gate=discordSetupGate();let calls=0;
        globalThis.fetch=async()=>{calls++;return gate.promise;};
        const pending=window.CList.publishers.Discord.publish({channel:'original'},'','text');
        check(calls===1,'Post dispatched once');f.enable(false);
        gate.resolve({ok:true,json:async()=>({ok:true,url:'https://discord.invalid/message'})});
        check(await pending==='https://discord.invalid/message'&&calls===1,'Accepted URL retained without replay');f.dispose();
    }],
    ['subscription preparation expires across disable/re-enable and fresh setup recovers',async check=>{
        const f=await enabledDiscordFixture(),gate=discordSetupGate();f.account.behavior.key=()=>gate.promise;
        const pending=f.button('<b>News</b>').onclick();await oauthAccountFlush();
        f.enable(false);f.enable(true);gate.resolve('key');await pending;
        check(f.account.writes.length===0,'Old subscription preparation cannot write accounts');
        f.account.behavior.key=null;await f.flow.open();await f.button('<b>News</b>').onclick();
        check(f.account.writes.length===1,'Fresh custom setup reuses shared account persistence');f.dispose();
    }],
    ['old admin controls cannot revive but freshly opened management works',async check=>{
        const f=await enabledDiscordFixture();await f.manage();f.field('discord-new-channel-name','Original');
        const old=f.button('Create Channel');f.enable(false);f.enable(true);await old.onclick();
        check(f.writes().length===0,'Expired admin controls cannot dispatch');
        await f.manage();f.field('discord-new-channel-name','Fresh');await f.button('Create Channel').onclick();
        check(f.writes().length===1,'Fresh admin controller permits one explicit command');f.dispose();
    }],
    ['old admin reads cannot render actionable rows after a policy round trip',async check=>{
        const f=await enabledDiscordFixture(),gate=discordSetupGate();f.behavior.adminRead=()=>gate.promise;
        const pending=f.manage();await oauthAccountFlush();f.enable(false);f.enable(true);
        gate.resolve({ok:true,json:async()=>[{id:'late',name:'Late'}]});await pending;
        check(!f.button('Create Channel'),'Old admin response cannot mount new action controls');
        f.behavior.adminRead=null;await f.manage();check(!!f.button('Create Channel'),'New explicit management read recovers');f.dispose();
    }],
    ['accepted admin transport receipts survive disablement while waiting',async check=>{
        const f=await enabledDiscordFixture(),gate=discordSetupGate();let accepted=0,calls=0;
        const pending=writeDiscordAdminChannel('create','bot',{guild_id:'guild',name:'Name'},async()=>{calls++;return gate.promise;},()=>accepted++);
        f.enable(false);gate.resolve({ok:true,status:204});await pending;
        check(calls===1&&accepted===1,'Accepted admin result is retained, not repeated');f.dispose();
    }],
];
