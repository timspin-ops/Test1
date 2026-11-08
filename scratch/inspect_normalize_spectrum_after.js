const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const idx = src.indexOf('normalizeSpectrumLevel');
console.log(src.slice(idx + 600, idx + 2000));
