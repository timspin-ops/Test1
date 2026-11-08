const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');

const matches = [];
const lines = app.split('\n');
lines.forEach((l, i) => {
  if (l.includes("'masterNoiseToggle'")) matches.push(`${i+1}: ${l.trim()}`);
});
console.log(matches.join('\n'));
