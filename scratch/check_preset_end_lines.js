const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const idx = src.indexOf('function applyInstantTherapyPreset(');
const endIdx = src.indexOf('function ', idx + 100);
const funcText = src.slice(idx, endIdx);

const lines = funcText.split('\n');
console.log(lines.slice(370, 420).join('\n'));
