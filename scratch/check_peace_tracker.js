const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');

const idx = app.indexOf('consumerPeaceHours');
console.log(app.substring(idx - 1500, idx + 800));
