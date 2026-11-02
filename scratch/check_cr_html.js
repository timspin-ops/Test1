const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const js = fs.readFileSync('js/app.js', 'utf8');

console.log('=== HTML CR Options ===');
html.split('\n').forEach((l, i) => {
  if (l.includes('crVoiceCount') || l.includes('crSweep') || l.includes('therapyRange') || l.includes('crDurationPreset')) {
    console.log(i + 1, l.trim());
  }
});
