const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const idx = src.indexOf('function openSaveCustomPresetModal');
console.log(src.slice(idx + 1800, idx + 4000));
