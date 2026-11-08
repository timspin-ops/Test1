const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');

function searchMatches(name) {
  const lines = app.split('\n');
  lines.forEach((l, i) => {
    if (l.includes(name)) console.log(`${i+1}: ${l.trim()}`);
  });
}

console.log('--- showPaywall calls ---');
searchMatches('showPaywall');

console.log('--- tinieProModal mentions ---');
searchMatches('tinieProModal');

console.log('--- btnProPurchase mentions ---');
searchMatches('btnProPurchase');

console.log('--- btnModeClinical mentions ---');
searchMatches('btnModeClinical');
