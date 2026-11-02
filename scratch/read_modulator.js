const fs = require('fs');
const gamma = fs.readFileSync('js/gamma-40.js', 'utf8');

const idx = gamma.indexOf('class Gamma40Modulator');
if (idx !== -1) {
  console.log(gamma.substring(idx, idx + 2500));
}
