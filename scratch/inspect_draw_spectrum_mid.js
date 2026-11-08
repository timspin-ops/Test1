const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const idx = src.indexOf('function drawSpectrumAnalyzer');
console.log(src.slice(idx + 800, idx + 2600));
