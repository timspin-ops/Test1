const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf('const DEFAULT_SOUND_ADV');
console.log(appJs.slice(sIdx - 120, sIdx + 200));
