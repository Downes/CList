/// <reference path="../../core/clist-types.js" />
// Thin account registration; the setup implementation is loaded only on action.
window.CList.schemas = window.CList.schemas || {};
window.CList.accountHooks = window.CList.accountHooks || {};
window.CList.schemas.PWS = {
    type:'PWS', instanceFromKey:true,
    kvKey:{label:'Space URL',placeholder:'https://pws.example.org/space/<id>/'},
    fields:[
        {key:'title',label:'Title',editable:true,inputType:'text',default:'My Web Space'},
        {key:'permissions',editable:false,inputType:'hidden',default:''},
        {key:'pwsOwnerDid',editable:false,inputType:'hidden',default:''},
        {key:'pwsStage',editable:false,inputType:'hidden',default:''},
        {key:'pwsPreparedUrl',editable:false,inputType:'hidden',default:''},
    ],
    accountHelp:{
        intro:'CList creates a unique PWS identity for each user to establish ownership of their Spaces. This identity is separate from your main CList DID and is reused for all your PWS Spaces. Its private key is encrypted in your CList account data; ',
        introAction:{label:'keep an encrypted account backup',action:'exportAccountData',suffix:'. You can also use Me → Options → Export Account Data. Keep the downloaded file and the password used at export time; use Import Account Data to recover your identity and Space connections.'},
        onboarding:{
            create:{label:'Prepare or access a Space',text:'For a new hosted Space, follow these steps. Hosted creation requires an administrator.',links:[],steps:[
                {text:'Click Prepare new hosted Space first. CList creates or recovers your PWS identity and fills in the Space URL.'},
                {text:'Choose a title and click Add Account. This saves the account, but does not create the remote Space.'},
                {text:'Reopen the saved account and click Create Space. Once connected, use Check connection to verify access.'},
            ]},
            connect:{label:'Connect an existing Space',text:'If you already own a Space, enter its HTTPS URL and a title, then click Add Account. CList checks that your saved PWS identity controls it. There is no need to prepare or create a new Space.',links:[]},
        },
        fields:[{label:'Space URL',text:'The canonical HTTPS address of your Space.'},{label:'Title',text:'Your local name for the Space.'}],
        create:[{label:'Add Account',text:'Save the connection or prepared Space URL without creating a remote Space.'}],
        edit:[{label:'Create Space',text:'Explicit administrator-gated creation of a saved new Space.'},{label:'Check connection',text:'Verify the Space and its controller using your existing PWS key.'},{label:'Delete',text:'Remove this account connection from CList; the remote Space and dedicated identity are retained.'}],
    },
};

async function pwsLoadSetup(current) {
    if (!current()) throw new Error('The PWS account form or service changed.');
    if (!await window.CList.startup.ensureGroups(['pws-setup'],current,{partial:true}) || !current()) throw new Error('PWS setup could not be loaded or the account form changed.');
}

window.CList.accountHooks.PWS = {
    async prepareSave(data) {
        const use = window.CList.serviceAccess.capture('PWS');
        await pwsLoadSetup(use.current);
        return pwsPrepareAccountData(data,pwsCaptureSetup(use.current));
    },
    decorateForm(context) { pwsRenderAccountActions(context); },
};
