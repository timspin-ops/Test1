const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf('function updateTopStatusChips()');
const endIdx = appJs.indexOf('chipNoise.classList.add', sIdx);
console.log(appJs.slice(sIdx, endIdx + 60));
