const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');

const idx = app.indexOf('// CONSUMER WELLNESS CONTROLLER');
console.log(app.substring(idx, idx + 600));
