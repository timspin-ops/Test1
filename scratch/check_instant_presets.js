const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf('function applyInstantTherapyPreset(');
console.log(appJs.slice(sIdx, sIdx + 3000));
