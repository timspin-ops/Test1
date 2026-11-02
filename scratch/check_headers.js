const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const fIdx = html.indexOf('id="viewFindMySound"');
console.log('=== viewFindMySound ===\n', html.slice(fIdx, fIdx + 500));

const sIdx = html.indexOf('id="viewSleepBetter"');
console.log('\n=== viewSleepBetter ===\n', html.slice(sIdx, sIdx + 500));
