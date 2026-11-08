const fs = require('fs');
const path = require('path');

// We can parse the MP3 frames and look at the raw sample levels or use a quick MP3 decoder or header inspector
// But even simpler: let's inspect the first 100KB of audio data in each file
const dir = 'Sound Samples';
const files = fs.readdirSync(dir);

console.log('Analyzing Sound Samples:');
files.forEach(f => {
  const p = path.join(dir, f);
  const stat = fs.statSync(p);
  console.log(`${f}: ${(stat.size / 1024 / 1024).toFixed(2)} MB`);
});
