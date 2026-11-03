const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');

const start = js.indexOf('// B. Bottom Grab (#analyzerResizeGrip)');
console.log(js.slice(start, start + 3500));
