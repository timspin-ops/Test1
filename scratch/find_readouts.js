const fs = require('fs');

const indexHtml = fs.readFileSync('index.html', 'utf8');

const matches = [];
const regex = /id=["']([^"']*readout[^"']*)["']/gi;
let m;
while ((m = regex.exec(indexHtml)) !== null) {
  matches.push(m[1]);
}
console.log('Readout IDs in index.html:', matches);
