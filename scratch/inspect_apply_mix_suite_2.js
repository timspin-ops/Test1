const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const idx = src.indexOf('function applyMixSettingsToSuite');
console.log(src.slice(idx + 1500, idx + 3000));
