const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

function showFunc(name, maxLen = 3000) {
  const idx = src.indexOf('function ' + name);
  if (idx !== -1) {
    console.log('=== ' + name + ' ===');
    console.log(src.slice(idx, idx + maxLen));
  } else {
    console.log('Not found: ' + name);
  }
}

showFunc('saveCustomMixToFavorites');
showFunc('playRawMixLayers');
showFunc('loadAndPlayMixInHearth');
