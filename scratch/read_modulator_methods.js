const fs = require('fs');
const gamma = fs.readFileSync('js/gamma-40.js', 'utf8').split('\n');
gamma.slice(60, 477).forEach((l, i) => {
  if (l.trim().startsWith('stop') || l.trim().startsWith('start') || l.includes('active') || l.includes('this.active')) {
    console.log(`${i+61}: ${l.trim()}`);
  }
});
