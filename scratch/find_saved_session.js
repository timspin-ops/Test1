const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');
const lines = app.split('\n');

lines.forEach((l, i) => {
    if (l.includes('tinie_saved_pitch_matched') || l.includes('loadSaved') || l.includes('loadSession') || l.includes('restoreSession')) {
        console.log(`Line ${i+1}: ${l.trim()}`);
    }
});
