const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');

const lines = app.split('\n');
lines.forEach((l, i) => {
  if (l.includes('setMasterVolume') || l.includes('dockMasterVolSlider') || l.includes('dockMuteBtn') || l.includes('linearRampToValueAtTime') || l.includes('setTargetAtTime')) {
    console.log(`${i+1}: ${l.trim()}`);
  }
});
