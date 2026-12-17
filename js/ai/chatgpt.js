//  chatgpt.js  -  helper and utility functions for ChatGPT API
//  Part of CList, the next generation of learning and connecting with your community
//
//  Version version 0.1 created by Stephen Downes on January 27, 2025
//
//  Copyright Stephen Downes 2025
//  Licensed under Creative Commons Attribution 4.0 International https://creativecommons.org/licenses/by/4.0/
//
//  This software carries NO WARRANTY OF ANY KIND.
//  This software is provided "AS IS," and you, its user, assume all risks when using it.

window.CList.schemas = window.CList.schemas || {};
window.CList.schemas['AI'] = {
    accountHelp: {
        onboarding: {
            "create": {
                "label": "1. Create or access your AI account",
                "text": "Enter the API endpoint of the AI provider or server you want to use. Create an account on that provider’s website, or ask a self-hosted server operator for access. OpenAI is one example; another endpoint may have different registration and credential pages.",
                "links": [
                    {
                        "label": "Open selected endpoint",
                        "path": ""
                    },
                    {
                        "label": "Create an OpenAI account (example)",
                        "url": "https://platform.openai.com/signup"
                    }
                ]
            },
            "connect": {
                "label": "2. Connect the account to CList",
                "text": "Obtain an API key from your chosen provider’s developer settings. In Account enter its API URL, project name, title and API Key, then save. Use the key and API endpoint from the same provider. The OpenAI links below are examples for OpenAI users, not registration pages for arbitrary AI servers.",
                "links": [
                    {
                        "label": "OpenAI API keys (example)",
                        "url": "https://platform.openai.com/api-keys"
                    },
                    {
                        "label": "Open selected provider/server",
                        "path": ""
                    }
                ]
            },
            "instance": {
                "label": "Instance or server URL",
                "placeholder": "https://your-server.example",
                "suggestions": [
                    {
                        "label": "https://api.openai.com/v1",
                        "value": "https://api.openai.com/v1"
                    }
                ]
            }
        },
        fields: [
            {"label": "Project", "text": "The project ID or account name used to identify this AI service configuration."},
            {"label": "Title", "text": "The name shown for this account in CList menus."},
            {"label": "API URL", "text": "The API address that CList uses to contact this AI service."},
            {"label": "Permissions", "text": "The capabilities available for this account. Keep its service defaults unless you want to change its capabilities."},
            {"label": "API Key", "text": "The API key issued by your selected AI provider."},
        ],
        create: [
            {"label": "Add Account", "text": "Save the new AI settings using CList account storage."},
            {"label": "Cancel / ← Back", "text": "Return without completing setup. Existing draft-close choices apply if you changed the form."},
        ],
        edit: [
            {"label": "Update Account", "text": "Save changes to this AI account."},
            {"label": "Delete", "text": "Remove this saved account from CList; this does not delete your account at the external service."},
            {"label": "Cancel / ← Back", "text": "Return using the existing draft-close choices."},
            {"label": "New AI Account", "text": "Create another AI account while keeping this form available."},
        ],
    },
    type: 'AI',
    instanceFromKey: false,
    kvKey: { label: 'Project', placeholder: 'project ID or name' },
    fields: [
        { key: 'title',       label: 'Title',       editable: true, inputType: 'text',     placeholder: 'My AI Service',            default: '' },
        { key: 'instance',    label: 'API URL',     editable: true, inputType: 'text',     placeholder: 'https://api.openai.com/v1', default: '' },
        { key: 'permissions', label: 'Permissions', editable: true, inputType: 'text',     placeholder: 'g',                        default: '' },
        { key: 'id',          label: 'API Key',     editable: true, inputType: 'password', placeholder: '',                         default: '' },
    ]
};


async function generateNewTemplateFromChatGPT(templateType, outputFormat, current = () => true) {
    const use = window.CList.serviceAccess?.capture('AI');
    use?.assert();
    const source = typeof captureEditorReadiness === 'function' ? captureEditorReadiness() : () => true;
    const owned = () => source() && current() && use?.current() !== false;
    if (window.CList.startup?.ensureGroups && !await window.CList.startup.ensureGroups(['ai-assistant'], owned)) { use?.assert(); throw new Error('Template loading expired.'); }
    use?.assert();
    if (!owned()) throw new Error('Template request expired.');
    return getChatGptTemplateRequests().generate(templateType, outputFormat, owned);
}

// Generate a template using ChatGPT. Shows a form in #load-options and resolves
// with the generated content once the user submits.
async function generateTemplateContent() {
    const use = window.CList.serviceAccess?.capture('AI'); use?.assert();
    const current = typeof captureEditorReadiness === 'function' ? captureEditorReadiness() : () => true;
    const owned = () => current() && use?.current() !== false;
    if (window.CList.startup?.ensureGroups && !await window.CList.startup.ensureGroups(['ai-assistant'], owned)) { use?.assert(); throw new Error('Template loading expired.'); }
    use?.assert(); if (!owned()) return null;
    return openTemplateForm();
}

function extractCodeContent(template) {
    const regex = /```(?:\w*\n)?([\s\S]*?)```/;
    const match = template.match(regex);
    return match && match[1] ? match[1].trim() : template;
}

(function () {
    window.CList.loaders = window.CList.loaders || [];
    window.CList.loaders.push({
        label:   'Generate template',
        icon:    'auto_awesome',
        // Declared for documentation; visible() below is the actual gate since it must
        // also match the account TYPE (AI specifically), which the flags alone can't express.
        requiresLogin:   true,
        requiresAccount: true,
        visible: () => typeof hasAIAccount === 'function' && hasAIAccount(),
        load:    async () => await generateTemplateContent()
    });
})();
