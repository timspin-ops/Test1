const path = require('path');
const fs = require('fs');

global.window = global;
global.document = {
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: () => {}
};
global.localStorage = { getItem: () => null, setItem: () => {} };
global.Audio = class {};
global.navigator = { mediaSession: { setActionHandler: () => {} } };

const rootDir = path.resolve(__dirname, '..');

console.log('Testing audio-engine.js syntax...');
const aeCode = fs.readFileSync(path.join(rootDir, 'js', 'audio-engine.js'), 'utf8');
new Function(aeCode);

console.log('Testing gamma-40.js syntax...');
const gammaCode = fs.readFileSync(path.join(rootDir, 'js', 'gamma-40.js'), 'utf8');
new Function(gammaCode);

console.log('Testing app.js syntax...');
const appCode = fs.readFileSync(path.join(rootDir, 'js', 'app.js'), 'utf8');
new Function(appCode);

console.log('ALL JAVASCRIPT SYNTAX CHECKS PASSED PERFECTLY!');
