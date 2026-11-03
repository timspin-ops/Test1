const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');

const start = js.indexOf('function drawSpectrumAnalyzer');
console.log(js.slice(start, start + 1500));
