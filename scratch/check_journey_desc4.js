const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf('JOURNEY_DESCRIPTIONS');
console.log(appJs.slice(sIdx + 1500, sIdx + 2500));
