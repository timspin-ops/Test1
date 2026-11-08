const fs = require('fs');
const code = fs.readFileSync('js/audio-engine.js', 'utf8');

const regex = /432/g;
let m;
while ((m = regex.exec(code)) !== null) {
  const line = code.substring(0, m.index).split('\n').length;
  console.log(`Line ${line}: ${code.substring(m.index - 20, m.index + 40).replace(/\n/g, ' ')}`);
}
