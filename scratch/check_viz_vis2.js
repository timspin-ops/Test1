const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');

const idx = app.indexOf('function updateVisualizerVisibility');
console.log(app.substring(idx + 800, idx + 2000));
