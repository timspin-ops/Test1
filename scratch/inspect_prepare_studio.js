const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const idx = src.indexOf('function prepareStudioFromCurrentPlayback');
console.log(src.slice(idx, idx + 2500));
