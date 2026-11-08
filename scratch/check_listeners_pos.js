const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf('function syncEnhancerButtonUI()');
console.log(appJs.slice(sIdx - 350, sIdx + 150));
