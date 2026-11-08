const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');

const p = js.indexOf('function playAtmosphereWithNotch');
console.log(js.slice(p, p + 1500));
