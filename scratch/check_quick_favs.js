const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');

const idx = app.indexOf('initQuickFavorites');
console.log(app.substring(idx, idx + 800));
