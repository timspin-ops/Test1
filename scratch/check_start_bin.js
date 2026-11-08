const fs = require('fs');
const code = fs.readFileSync('js/audio-engine.js', 'utf8');

const regex = /startBinaural\s*\(/g;
let m = regex.exec(code);
if (m) {
  const line = code.substring(0, m.index).split('\n').length;
  console.log('startBinaural line: ' + line);
  console.log(code.substring(m.index, m.index + 1500));
}
