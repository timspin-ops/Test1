const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const idx = src.indexOf('function renderConsumerFavorites');
console.log(src.slice(idx + 3700, idx + 5700));
