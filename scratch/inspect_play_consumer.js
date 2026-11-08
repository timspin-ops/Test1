const fs = require('fs');

const appJs = fs.readFileSync('js/app.js', 'utf8');
const pos = appJs.indexOf('function playConsumerNoiseWithNotch');
console.log(appJs.substring(pos, pos + 2500));
