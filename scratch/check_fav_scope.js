const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const defIdx = appJs.indexOf('function toggleQuickFavorite(');
console.log('function toggleQuickFavorite at:', defIdx);
console.log(appJs.slice(Math.max(0, defIdx - 200), defIdx + 200));
