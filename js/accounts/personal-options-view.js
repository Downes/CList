function applyPersonalOptionsTheme(enabled) {
    document.documentElement.classList.toggle('dark-mode', enabled);
    const errors = [];
    try {
        if (window.tinymce) window.tinymce.editors.forEach(editor => {
            try {
                const doc = editor.getDoc(); if (!doc) return;
                let style = doc.getElementById('clist-dm');
                if (enabled) { if (!style) { style = doc.createElement('style'); style.id = 'clist-dm'; doc.head.appendChild(style); } style.textContent = 'body{background:#1e1e1e!important;color:#e0e0e0!important}'; }
                else if (style) style.remove();
            } catch (error) { errors.push(error); }
        });
    } catch (error) { errors.push(error); }
    return errors;
}
function createPersonalOptionsView(host) {
    const root = document.createElement('div'); root.className = 'account-list';
    function button(id, text, secondary = false) { const node = document.createElement('button'); node.type = 'button'; node.id = id; node.className = 'btn-small account-button'; node.textContent = text; root.appendChild(node); return node; }
    const back = button('options-back-btn', '← Back', true), title = document.createElement('div'); title.className = 'list-tip'; title.textContent = 'Options'; root.appendChild(title);
    const dark = button('options-dark-mode-toggle', 'Dark Mode: Off'), darkHelp = document.createElement('p'); darkHelp.textContent = 'Switch between light and dark colour schemes.'; darkHelp.className = 'list-tip'; darkHelp.hidden = true; darkHelp.dataset.optionsHelp = '1'; root.appendChild(darkHelp);
    const web = button('options-webmention-toggle', 'WebMention: Off'), webHelp = document.createElement('p'); webHelp.textContent = 'When on, WebMention notifies source URLs after each publish. '; webHelp.className = 'list-tip'; webHelp.hidden = true; webHelp.dataset.optionsHelp = '1'; root.appendChild(webHelp);
    const spec = document.createElement('a'); spec.href = 'https://www.w3.org/TR/webmention/'; spec.textContent = 'About WebMention'; spec.target = '_blank'; spec.rel = 'noopener noreferrer'; webHelp.appendChild(spec);
    const servicesButton = button('options-services-btn', 'Services');
    const servicesHelp = document.createElement('p'); servicesHelp.className = 'list-tip'; servicesHelp.hidden = true; servicesHelp.dataset.optionsHelp = '1';
    servicesHelp.textContent = 'Enable or disable the account types available in CList. Accounts and drafts are kept.'; root.appendChild(servicesHelp);
    const services = document.createElement('div'); services.hidden = true;
    const exportButton = button('options-export-local-account', 'Export Account Data');
    const exportHelp = document.createElement('p'); exportHelp.className = 'list-tip'; exportHelp.hidden = true; exportHelp.dataset.optionsHelp = '1';
    exportHelp.textContent = 'You are running CList from ' + host + '. To migrate, export here, enter your password and save the file. Register and log in at the new location, then import the file there using your old password.'; root.appendChild(exportHelp);
    const importButton = button('options-import-local-account', 'Import Account Data');
    const importHelp = document.createElement('p'); importHelp.className = 'list-tip'; importHelp.hidden = true; importHelp.dataset.optionsHelp = '1';
    importHelp.textContent = 'Choose the file exported from your old location, then use the old password to unlock it.'; root.appendChild(importHelp);
    const input = document.createElement('input'); input.id = 'optionsImportLocalAccountInput'; input.type = 'file'; input.accept = 'application/json'; input.style.display = 'none'; root.appendChild(input);
    const about = document.createElement('a'); about.className = 'btn-small account-button'; about.href = 'about.html'; about.textContent = 'About CList'; about.target = '_blank'; about.rel = 'noopener noreferrer'; root.appendChild(about);
    const helpButton = button('options-help', 'Help');
    helpButton.setAttribute('aria-expanded', 'false');
    helpButton.onclick = () => {
        const expanded = helpButton.getAttribute('aria-expanded') !== 'true';
        helpButton.setAttribute('aria-expanded', String(expanded));
        root.querySelectorAll('[data-options-help]').forEach(item => { item.hidden = !expanded; });
    };
    const feedback = document.createElement('div'); feedback.setAttribute('role', 'status'); root.appendChild(feedback);
    back.remove();
    const main = document.createElement('div');
    while (root.firstChild) main.appendChild(root.firstChild);
    root.append(main, services);
    const current = () => { if (!root.isConnected) return false; for (let node = root; node; node = node.parentNode) if (node.style?.display === 'none' || node.hidden) return false; return true; };
    return {
        element: root, services, current,
        showServices(createPanel) {
            if (!current()) return;
            main.hidden = true; services.hidden = false; services.replaceChildren();
            const returnButton = document.createElement('button'); returnButton.type = 'button'; returnButton.className = 'btn-small account-button'; returnButton.textContent = '← Back';
            returnButton.onclick = () => { if (current()) { services.hidden = true; main.hidden = false; } };
            services.appendChild(returnButton);
            services.appendChild(createPanel(() => current() && !services.hidden));
        },
        bind(controller) { servicesButton.onclick = () => current() && controller.services(); back.onclick = () => current() && controller.back(); dark.onclick = () => current() && controller.toggle('dark'); web.onclick = () => current() && controller.toggle('web'); exportButton.onclick = () => current() && controller.export(); importButton.onclick = () => current() && controller.import();
            input.onchange = () => { const file = input.files?.[0]; input.value = ''; return current() && controller.file(file); }; },
        render(model) {
            for (const [node, label, enabled] of [[dark, 'Dark Mode', model.dark], [web, 'WebMention', model.web]]) {
                const icon = document.createElement('span'); icon.className = 'material-icons'; icon.setAttribute('aria-hidden', 'true'); icon.textContent = enabled ? 'toggle_on' : 'toggle_off'; icon.dataset.toggleState = enabled ? 'on' : 'off';
                const text = document.createElement('span'); text.textContent = label;
                node.replaceChildren(icon, text); node.title = label + ': ' + (enabled ? 'On' : 'Off');
            } dark.disabled = web.disabled = model.busy; dark.setAttribute('aria-pressed', String(model.dark)); web.setAttribute('aria-pressed', String(model.web)); },
        pickFile() { if (current()) input.click(); },
        report(text, choices = [], error = false) {
            feedback.innerHTML = ''; feedback.className = error ? 'error-message' : 'feed-status-message'; feedback.textContent = text;
            for (const [label, action] of choices) { const retry = document.createElement('button'); retry.className = 'btn-small'; retry.textContent = label; feedback.appendChild(retry); retry.onclick = () => current() && feedback.contains(retry) && action(); }
        },
    };
}
