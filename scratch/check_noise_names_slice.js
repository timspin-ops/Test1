const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf('media-forest-breeze');
console.log(appJs.slice(sIdx - 50, sIdx + 500));
