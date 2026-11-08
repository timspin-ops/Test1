const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf('applyInstantTherapyPreset(');
console.log(appJs.slice(sIdx + 5000, sIdx + 9000));
