const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const idx = src.indexOf('function applyMixSettingsToSuite');
console.log(src.slice(idx + 2500, idx + 4000));
