const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const matches = [];
const lines = html.split('\n');
lines.forEach((l, i) => {
  if (l.includes('Modal') || l.includes('modal') || l.includes('Wizard') || l.includes('wizard')) {
    if (l.includes('id=')) {
      matches.push((i + 1) + ': ' + l.trim());
    }
  }
});
console.log(matches.join('\n'));
