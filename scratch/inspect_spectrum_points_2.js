const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const idx = src.indexOf('spectrumPeak = Math.max');
console.log(src.slice(idx - 100, idx + 1000));
