const fs = require('fs');

const appJs = fs.readFileSync('js/app.js', 'utf8');
const pos = appJs.indexOf('Priority 1: User\'s saved custom mixes');
console.log(appJs.substring(pos, pos + 2500));
