const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');

const p = js.indexOf('function startActiveHearthTrack');
console.log(js.slice(p + 1000, p + 2500));
