const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const idx = src.indexOf('High-frequency acoustic air lift for natural field recordings');
console.log(src.slice(idx, idx + 1800));
