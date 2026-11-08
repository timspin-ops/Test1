const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf("presetKey === 'total-reset'");
console.log(appJs.slice(sIdx - 100, sIdx + 1500));
