// Resolve test source names against the actual owned JS tree. Production URLs
// remain explicit: this helper never intercepts reads or redirects stale URLs.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const names = new Map();
function visit(directory) {
    for (const entry of fs.readdirSync(path.join(root, directory), {withFileTypes: true})) {
        if (entry.name === 'vendor') continue;
        const file = directory + '/' + entry.name;
        if (entry.isDirectory()) visit(file);
        else if (entry.name.endsWith('.js')) {
            if (names.has(entry.name)) throw Error('Ambiguous script filename: ' + entry.name);
            names.set(entry.name, file);
        }
    }
}
visit('js');
function scriptPath(name) {
    const filename = path.posix.basename(String(name).replaceAll('\\', '/'));
    const result = names.get(filename);
    if (!result) throw Error('Unknown script filename: ' + filename);
    return result;
}
module.exports = {scriptPath};
