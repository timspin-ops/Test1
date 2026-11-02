const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');
const idx = app.indexOf('async purchase(productId');
console.log(app.substring(idx + 1200, idx + 2400));
