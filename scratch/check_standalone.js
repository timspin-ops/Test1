const fs = require('fs');
const ae = fs.readFileSync('js/audio-engine.js', 'utf8');
const app = fs.readFileSync('js/app.js', 'utf8');

console.log('--- ae standaloneMediaAudio ---');
ae.split('\n').forEach((l, i) => {
  if (l.includes('standaloneMediaAudio')) console.log(`ae:${i+1}: ${l.trim()}`);
});

console.log('--- app standaloneMediaAudio ---');
app.split('\n').forEach((l, i) => {
  if (l.includes('standaloneMediaAudio')) console.log(`app:${i+1}: ${l.trim()}`);
});
