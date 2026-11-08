const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf('container.innerHTML = items.map(function(item) {');
console.log(appJs.slice(sIdx + 800, sIdx + 2400));
