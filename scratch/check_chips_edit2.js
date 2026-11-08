const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf('function updateTopStatusChips()');
console.log(appJs.slice(sIdx + 900, sIdx + 1800));
