const fs = require('fs');

const appJs = fs.readFileSync('js/app.js', 'utf8');
const lines = appJs.split('\n');

const occurrences = [];
lines.forEach((l, idx) => {
  if (l.toLowerCase().includes('tinie')) {
    occurrences.push({ line: idx + 1, text: l.trim() });
  }
});

console.log(`Found ${occurrences.length} occurrences in js/app.js:`);
occurrences.forEach(o => console.log(`L${o.line}: ${o.text}`));
