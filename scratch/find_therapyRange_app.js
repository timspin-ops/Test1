const fs = require('fs');

const appJs = fs.readFileSync('js/app.js', 'utf8');

const regex = /therapyRange/g;
let m;
const matches = [];
while ((m = regex.exec(appJs)) !== null) {
  matches.push(m.index);
}
console.log('therapyRange occurrences:', matches.length);
matches.forEach(idx => {
  console.log('--- occurrence at ' + idx + ' ---');
  console.log(appJs.slice(Math.max(0, idx - 150), Math.min(appJs.length, idx + 250)));
});
