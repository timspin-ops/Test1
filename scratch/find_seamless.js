const fs = require('fs');

const eng = fs.readFileSync('js/audio-engine.js', 'utf8');
const lines = eng.split('\n');

lines.forEach((l, idx) => {
  if (l.toLowerCase().includes('seamless') || l.includes('playDualDeckAudio') || l.includes('playMediaBuffer')) {
    console.log(`L${idx+1}: ${l}`);
  }
});
