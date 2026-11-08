const fs = require('fs');
const ae = fs.readFileSync('js/audio-engine.js', 'utf8');
const app = fs.readFileSync('js/app.js', 'utf8');

console.log('--- ae disconnect calls ---');
ae.split('\n').forEach((l, i) => {
  if (l.includes('.disconnect(')) console.log(`ae:${i+1}: ${l.trim()}`);
});

console.log('--- app disconnect calls ---');
app.split('\n').forEach((l, i) => {
  if (l.includes('.disconnect(')) console.log(`app:${i+1}: ${l.trim()}`);
});
