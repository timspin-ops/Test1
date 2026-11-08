const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

const matches = [];
const lines = css.split('\n');
lines.forEach((l, i) => {
  if (l.includes('tinieProModal') || l.includes('pro-paywall') || l.includes('wizard-modal-overlay')) {
    matches.push(`L${i+1}: ${l.trim()}`);
  }
});
console.log('Matches in style.css:', matches.length);
console.log(matches.slice(0, 30).join('\n'));
