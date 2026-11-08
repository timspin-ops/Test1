const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

console.log('--- Advanced Acoustic CR Settings ---');
const crIdx = html.indexOf('Advanced Acoustic CR Settings');
if (crIdx !== -1) {
  console.log(html.substring(crIdx - 100, crIdx + 1200));
}
