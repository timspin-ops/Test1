const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf('function renderConsumerFavorites(');
console.log(appJs.slice(sIdx + 1200, sIdx + 2800));
