const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');

const lines = app.split('\n');
lines.forEach((l, i) => {
  if (l.includes("getElementById('noiseType')") || l.includes('noiseType.value')) {
    console.log(`${i+1}: ${l.trim()}`);
  }
});
