const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const defIdx = appJs.indexOf('function toggleQuickFavorite(');
// Find preceding function declarations
let pre = appJs.slice(Math.max(0, defIdx - 1500), defIdx);
console.log('Preceding 1500 chars:');
console.log(pre);
