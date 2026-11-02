const fs = require('fs');
const gamma = fs.readFileSync('js/gamma-40.js', 'utf8');
const lines = gamma.split('\n');

lines.forEach((l, i) => {
    if (l.includes('hasMatchedAtLeastOneTone') || l.includes('requirePitchMatchGate') || l.includes('pitchMatch')) {
        console.log(`gamma-40.js:${i+1}: ${l.trim()}`);
    }
});
