const fs = require('fs');
const code = fs.readFileSync('js/app.js', 'utf8');

const regex = /TONE 1|activeCrStep|crWaveColors|drawSpectrum|waterfall/g;
let m;
while ((m = regex.exec(code)) !== null) {
  const line = code.substring(0, m.index).split('\n').length;
  console.log('Line ' + line + ': ' + code.substring(m.index - 20, m.index + 60).replace(/\n/g, ' '));
}
