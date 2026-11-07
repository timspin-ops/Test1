const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const start = src.indexOf('const normalizeSpectrumLevel = (rawLevel, freq, nq) => {');
const end = src.indexOf('const isStandaloneActive =', start);
console.log(src.slice(start, end));
