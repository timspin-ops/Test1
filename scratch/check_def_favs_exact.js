const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf('function getDefaultFavoritesList');
console.log(appJs.slice(sIdx, sIdx + 1100));
