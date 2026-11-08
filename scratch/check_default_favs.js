const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const defIdx = appJs.indexOf('function getDefaultFavoritesList');
console.log(appJs.slice(defIdx, defIdx + 1200));
