const fs = require('fs');
const content = fs.readFileSync('js/app.js', 'utf8');
const lines = content.split('\n');
lines.forEach((l, i) => {
  if (l.includes("atmosphere === 'focus'") || l.includes('startBinaural') || l.includes('playFavorite') || l.includes('startActiveHearthTrack') || l.includes('quick-fav-pill-btn') || l.includes('playCustomQuickFavorite')) {
    console.log((i+1) + ': ' + l.trim().substring(0, 100));
  }
});
