const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf("presetKey === 'total-reset'");
console.log(appJs.slice(sIdx - 50, sIdx + 1100));
