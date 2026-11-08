const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const defIdx = appJs.indexOf('function getQuickFavorites(');
console.log(appJs.slice(defIdx, defIdx + 2000));
