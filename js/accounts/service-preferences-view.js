// Services controls and feedback only. No account credentials or persistence.
function createServicePreferencesView(parentCurrent) {
    const root = document.createElement('section'), heading = document.createElement('h3');
    root.id = 'options-services'; heading.textContent = 'Services'; root.appendChild(heading);
    const help = document.createElement('p');
    help.textContent = 'Enable or disable services below. Each change is saved immediately. Accounts and drafts are kept. Disabling stops new requests; it does not cancel requests already sent or revoke credentials.';
    root.appendChild(help);
    const controls = document.createElement('div'), feedback = document.createElement('div');
    feedback.setAttribute('role','status'); root.append(controls,feedback);
    let controller, revision = 0;
    const current = () => parentCurrent() && root.isConnected;
    function button(label, action, disabled = false) {
        const node = document.createElement('button'), version = revision;
        node.type = 'button'; node.className = 'btn-small'; node.textContent = label; node.disabled = disabled;
        node.onclick = () => !node.disabled && version === revision && current() && node.isConnected && action();
        controls.appendChild(node); return node;
    }
    return {element:root,current,bind(value){controller=value;},
        render(model) {
            revision++; controls.innerHTML = '';
            for (const {type,enabled} of model.types) {
                const node = button(type + ': ' + (enabled === null ? 'Unavailable' : enabled ? 'Enabled' : 'Disabled'),()=>controller.toggle(type),model.locked);
                node.setAttribute('aria-pressed',String(enabled === true));
                node.title = enabled ? 'Disable '+type : 'Enable '+type;
            }
            if (model.action) button({read:'Read services',check:'Check saved change',refresh:'Retry choices'}[model.action],()=>controller.recover(),model.busy);
            feedback.className = ['failed','uncertain','refresh-failed'].includes(model.phase) ? 'error-message' : 'feed-status-message';
            feedback.textContent = model.message || (model.busy ? 'Working...' : 'Changes apply to this CList account and account store.');
        },
        failure(error){feedback.className='error-message';feedback.textContent=error.message;},
    };
}
