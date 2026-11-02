const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');

const matches = [];
const lines = app.split('\n');
lines.forEach((l, i) => {
  if (l.includes('getByteFrequencyData') || l.includes('analyserL') || l.includes('analyserR') || l.includes('audio.analyser')) {
    matches.push(`${i+1}: ${l.trim()}`);
  }
});
console.log(matches.slice(0, 20).join('\n'));
