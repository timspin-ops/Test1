const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');
const lines = app.split('\n');

console.log('Searching for matchedTones occurrences...');
lines.forEach((l, i) => {
    if (l.includes('matchedTones') || l.includes('hasMatchedAtLeastOneTone')) {
        console.log(`Line ${i+1}: ${l.trim().substring(0, 110)}`);
    }
});
