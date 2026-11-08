const fs = require('fs');

const appJs = fs.readFileSync('js/app.js', 'utf8');
console.log(appJs.substring(39300, 39900));
