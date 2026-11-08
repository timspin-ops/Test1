const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const lines = html.split('\n');

lines.forEach((l, i) => {
    if (l.toLowerCase().includes('matched') || l.toLowerCase().includes('matching')) {
        console.log(`Line ${i+1}: ${l.trim().substring(0, 110)}`);
    }
});
