const fs = require('fs');
const code = fs.readFileSync('js/audio-engine.js', 'utf8');

const regex = /crOscs|crInterval|startCRTherapy|scheduleCRBurst/g;
let m;
while ((m = regex.exec(code)) !== null) {
  const line = code.substring(0, m.index).split('\n').length;
  console.log('audio-engine.js line ' + line + ': ' + code.substring(m.index - 20, m.index + 50).replace(/\n/g, ' '));
}
