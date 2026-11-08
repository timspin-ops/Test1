const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf('function renderConsumerFavorites(');
console.log(appJs.slice(sIdx + 2600, sIdx + 4500));
