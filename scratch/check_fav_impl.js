const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

console.log(appJs.slice(470350, 473000));
