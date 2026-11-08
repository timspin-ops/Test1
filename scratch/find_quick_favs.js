const fs = require('fs');
const content = fs.readFileSync('js/app.js', 'utf8');
const lines = content.split('\n');
lines.forEach((l, i) => {
  if (l.includes('quick-fav') || l.includes('quickFav') || l.includes('tinie_quick_favs') || l.includes('quickFavPill')) {
    console.log((i+1) + ': ' + l.trim().substring(0, 100));
  }
});
