const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8').split('\n');

app.forEach((l, i) => {
  if (l.includes('dockMute') || l.includes('preMuteVol') || l.includes('setMasterVolume')) {
    console.log(`${i+1}: ${l.trim()}`);
  }
});
