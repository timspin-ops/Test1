const fs = require('fs');
const code = fs.readFileSync('js/audio-engine.js', 'utf8');

const regex = /playNextCRTone\s*\(/g;
let m;
while ((m = regex.exec(code)) !== null) {
  const line = code.substring(0, m.index).split('\n').length;
  console.log(`Line ${line}: ${code.substring(m.index - 50, m.index + 100).replace(/\n/g, ' ')}`);
}
