const fs = require('fs');

const appJs = fs.readFileSync('js/app.js', 'utf8');
const pos = appJs.indexOf('function renderConsumerFavorites');
console.log(appJs.substring(pos, pos + 3000));
