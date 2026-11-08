const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf('updateTopStatusChips');
console.log(appJs.slice(sIdx + 1600, sIdx + 3200));
