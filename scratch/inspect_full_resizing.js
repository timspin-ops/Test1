const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');

const start = js.indexOf('function initRefinedVisualizerResizing() {');
const end = js.indexOf('initRefinedVisualizerResizing();');
console.log(js.slice(start, end + 35));
