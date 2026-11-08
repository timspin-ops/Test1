const fs = require('fs');

const html = fs.readFileSync('index.html', 'utf8');
const lines = html.split('\n');

const found = [];
lines.forEach((l, i) => {
  if (l.includes('Sonora') || l.includes('sonora') || l.includes('Tinie') || l.includes('tinie')) {
    found.push({ line: i + 1, text: l.trim() });
  }
});

console.log(`Found ${found.length} occurrences in index.html:`);
found.forEach(f => console.log(`L${f.line}: ${f.text}`));
