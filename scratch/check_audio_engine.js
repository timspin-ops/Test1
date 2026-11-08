const fs = require('fs');
const ae = fs.readFileSync('js/audio-engine.js', 'utf8');

console.log('Audio engine size:', ae.length);
const lines = ae.split('\n');
lines.forEach((l, i) => {
  if (l.includes('destination') || l.includes('suspend') || l.includes('resume') || l.includes('masterGain') || l.includes('ensureRunning')) {
    console.log(`${i+1}: ${l.trim()}`);
  }
});
