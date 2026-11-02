const fs = require('fs');
const ae = fs.readFileSync('js/audio-engine.js', 'utf8');

ae.split('\n').forEach((l, i) => {
  if (l.includes('playStandaloneMediaAudio')) {
    console.log(`${i+1}: ${l.trim()}`);
  }
});
