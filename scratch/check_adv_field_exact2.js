const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf('ADV_FIELD_IDS.forEach(([id, key]) => {', 15600);
console.log(appJs.slice(sIdx - 100, sIdx + 400));
