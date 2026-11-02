const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');
const lines = app.split('\n');

console.log('Searching for toneSlots occurrences...');
lines.forEach((l, i) => {
    if (l.includes('toneSlots')) {
        console.log(`Line ${i+1}: ${l.trim().substring(0, 110)}`);
    }
});
