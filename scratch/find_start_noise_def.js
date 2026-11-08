const fs = require('fs');

const eng = fs.readFileSync('js/audio-engine.js', 'utf8');

const regex = /startNoise\s*\([^)]*\)\s*\{/;
const m = eng.match(regex);
if (m) {
  const pos = m.index;
  console.log(eng.substring(pos, pos + 2500));
}
