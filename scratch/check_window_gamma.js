const fs = require('fs');
const gamma = fs.readFileSync('js/gamma-40.js', 'utf8').split('\n');
gamma.forEach((l, i) => {
  if (l.includes('window.gamma40')) console.log(`${i+1}: ${l}`);
});
