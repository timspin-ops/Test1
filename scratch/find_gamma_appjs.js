const fs = require('fs');
const content = fs.readFileSync('js/app.js', 'utf8');
const lines = content.split('\n');
lines.forEach((l, i) => {
  if (l.includes('viewGamma40')) {
    console.log((i+1) + ': ' + l.trim());
  }
});
