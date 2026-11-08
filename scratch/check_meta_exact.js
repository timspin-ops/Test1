const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf("'total-reset':");
console.log(appJs.slice(sIdx - 100, sIdx + 200));
