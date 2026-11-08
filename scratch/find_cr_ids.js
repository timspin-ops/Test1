const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8').split('\n');
html.forEach((line, i) => {
  if (line.includes('id="cr') || line.includes('id="therapy') || line.includes('id="binaural')) {
    console.log((i+1) + ': ' + line.trim().slice(0, 100));
  }
});
