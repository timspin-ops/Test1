const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const idx = src.indexOf('function applyInstantTherapyPreset(');
console.log(src.slice(idx + 4400, idx + 6800));
