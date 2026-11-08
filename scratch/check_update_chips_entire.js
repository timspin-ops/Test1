const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf('function updateTopStatusChips()');
const endIdx = appJs.indexOf('function updateNoiseReverbLabel', sIdx);
console.log(appJs.slice(sIdx, endIdx));
