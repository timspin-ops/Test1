const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');
const lines = app.split('\n');

lines.forEach((l, i) => {
    if (l.includes('gatePitchMatch') || l.includes('viewPitchMatch')) {
        console.log(`Line ${i+1}: ${l.trim()}`);
    }
});
