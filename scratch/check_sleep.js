const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');
const lines = js.split('\n');

console.log('=== toggleSleepPlaybackWithNotch ===');
lines.forEach((l, i) => {
  if (l.includes('toggleSleepPlaybackWithNotch')) {
    console.log(i + 1, l);
    console.log(lines.slice(i, i + 35).join('\n'));
  }
});
