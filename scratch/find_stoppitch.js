const fs = require('fs');
const ae = fs.readFileSync('js/audio-engine.js', 'utf8').split('\n');
ae.forEach((l, i) => {
  if (l.includes('stopPitchTone')) console.log(`${i+1}: ${l}`);
});
