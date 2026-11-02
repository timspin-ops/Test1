const fs = require('fs');
const engine = fs.readFileSync('js/audio-engine.js', 'utf8');

const methods = [...engine.matchAll(/([a-zA-Z0-9_]+)\s*\([^)]*\)\s*\{/g)].map(m => m[1]);
console.log('Audio engine methods:', methods.filter(m => !m.startsWith('if') && !m.startsWith('for') && !m.startsWith('catch')));
