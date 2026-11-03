const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');

const p = js.indexOf('function startActiveHearthTrack');
console.log(js.slice(p, p + 1400));
