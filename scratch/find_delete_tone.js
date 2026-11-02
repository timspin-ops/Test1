const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');
const lines = app.split('\n');

lines.forEach((l, i) => {
    if (l.includes('deleteTone') || l.includes('removeTone') || l.includes('clearTone') || (l.includes('delete') && l.includes('slot'))) {
        console.log(`Line ${i+1}: ${l.trim().substring(0, 110)}`);
    }
});
