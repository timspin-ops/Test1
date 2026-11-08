const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
html.split('\n').forEach((l, idx) => {
  if (l.includes('id="viewNoise"') || l.includes('id="viewBinaural"') || l.includes('Enhanced Soundscape') || l.includes('soundscape-enhancers') || l.includes('Acoustic Tone & Ambience') || l.includes('Source Sound')) {
    console.log(`${idx + 1}: ${l.trim()}`);
  }
});
