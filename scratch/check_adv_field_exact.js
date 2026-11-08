const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf('ADV_FIELD_IDS.forEach(([id, key]) => {');
console.log(appJs.slice(sIdx - 100, sIdx + 400));
