const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const matches = [];
const lines = html.split('\n');
lines.forEach((l, i) => {
  if (l.includes('deck-vol-') || l.includes('module-vol') || l.includes('dock-vol') || l.includes('dock-module-volume') || l.includes('deck-volume')) {
    matches.push((i + 1) + ': ' + l.trim());
  }
});
console.log(matches.join('\n'));
