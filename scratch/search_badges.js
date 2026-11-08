const fs = require('fs');

const appJs = fs.readFileSync('js/app.js', 'utf8');
const indexHtml = fs.readFileSync('index.html', 'utf8');

console.log('Searching for 2s Fixed or ±1/6 Oct in index.html:');
const matches1 = indexHtml.match(/.*(2s Fixed|±1\/6 Oct|1\/6 Oct).* /g);
console.log(matches1);

console.log('Searching for 2s Fixed or 1/6 Oct in js/app.js:');
const lines = appJs.split('\n');
lines.forEach((line, i) => {
  if (line.includes('2s Fixed') || line.includes('±1/6 Oct') || line.includes('crDurationBadge') || line.includes('therapyRangeBadge') || line.includes('cr-badge')) {
    console.log(`app.js L${i+1}: ${line}`);
  }
});
