const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const mIdx = appJs.indexOf('JOURNEY_METADATA_MAP =');
console.log('JOURNEY_METADATA_MAP:');
console.log(appJs.slice(mIdx, mIdx + 1500));
