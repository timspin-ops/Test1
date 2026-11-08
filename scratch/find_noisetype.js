const fs = require('fs');
const content = fs.readFileSync('js/app.js', 'utf8');
content.split('\n').forEach((l, i) => {
  if (l.includes("getElementById('noiseType')")) {
    console.log((i+1) + ': ' + l.trim());
  }
});
