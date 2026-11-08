const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf('if (chipBinaural) {');
console.log(appJs.slice(sIdx, sIdx + 1500));
