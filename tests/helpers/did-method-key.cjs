// Supplies the real didMethodPublicKeyJwk (js/core/crypto_utils.js) to test
// contexts. It runs in its own context so loading crypto_utils.js never replaces
// the signing/verification stubs a test injects into its own context. Only
// base64UrlEncode is taken from utilities.js, whose top level needs a page.
const fs = require('node:fs');
const vm = require('node:vm');
const {scriptPath} = require('./script-paths.cjs');

function functionSource(file, name) {
    const text = fs.readFileSync(scriptPath(file), 'utf8');
    const start = text.indexOf('function ' + name + '(');
    const end = text.indexOf('\n}\n', start);
    if (start < 0 || end < 0) throw Error('Cannot find ' + name + ' in ' + file);
    return text.slice(start, end + 2);
}

const context = vm.createContext({btoa, atob});
vm.runInContext(functionSource('utilities.js', 'base64UrlEncode'), context);
vm.runInContext(fs.readFileSync(scriptPath('crypto_utils.js'), 'utf8'), context);

module.exports = {didMethodPublicKeyJwk: context.didMethodPublicKeyJwk};
