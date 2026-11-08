const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf('const chipGamma = document.getElementById');
console.log(appJs.slice(sIdx + 500, sIdx + 1600));
