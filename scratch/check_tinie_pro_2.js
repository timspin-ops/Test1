const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');

const idx = app.indexOf('window.TiniePro =');
console.log(app.substring(idx + 2200, idx + 5000));
