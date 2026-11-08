const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');

const start = js.indexOf('function initRefinedVisualizerResizing() {');
console.log(js.slice(start - 800, start));
