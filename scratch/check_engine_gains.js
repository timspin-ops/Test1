const fs = require('fs');
const engine = fs.readFileSync('js/audio-engine.js', 'utf8');

const matches = engine.match(/\b\w+Volume\w*\s*\(/g);
console.log('Volume methods:', matches);

const gainMatches = engine.match(/this\.\w+Gain\b/g);
console.log('Gain nodes:', [...new Set(gainMatches)]);
