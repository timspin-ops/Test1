const fs = require('fs');

const eng = fs.readFileSync('js/audio-engine.js', 'utf8');

const regex = /playSeamlessAudioLoop\s*\([^)]*\)\s*\{/;
const m = eng.match(regex);
if (m) {
  console.log(eng.substring(m.index, m.index + 2500));
}
