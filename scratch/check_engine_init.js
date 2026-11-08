const fs = require('fs');
const code = fs.readFileSync('js/audio-engine.js', 'utf8');

const regex = /^\s*init\s*\(\)\s*\{/m;
let m = regex.exec(code);
if (m) {
  const line = code.substring(0, m.index).split('\n').length;
  console.log('audio.init() line: ' + line);
  console.log(code.substring(m.index, m.index + 1200));
}
