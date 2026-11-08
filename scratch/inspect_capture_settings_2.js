const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const idx = src.indexOf('function captureCurrentSuiteSettings');
console.log(src.slice(idx + 1200, idx + 2500));
