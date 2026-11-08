const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const matches = [];
const lines = html.split('\n');
lines.forEach((l, i) => {
  if (l.includes('pro-only')) {
    matches.push(`L${i+1}: ${l.trim()}`);
  }
});
console.log('Total pro-only elements in index.html:', matches.length);
console.log(matches.slice(0, 30).join('\n'));
