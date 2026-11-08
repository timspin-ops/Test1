const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf('audio.startCRTherapy(');
console.log(appJs.slice(sIdx - 150, sIdx + 450));
