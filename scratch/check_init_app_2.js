const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');

const idx = app.indexOf('function initApp(');
console.log(app.substring(idx + 1000, idx + 2500));
