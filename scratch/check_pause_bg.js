const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const idx = src.indexOf('function pauseBackgroundForPitchMatch(');
console.log(src.slice(idx, idx + 1000));
