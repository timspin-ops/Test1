const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');
const lines = app.split('\n');
lines.forEach((l, i) => {
    if (l.includes('notchEnabled') && (l.includes('checked') || l.includes('default') || l.includes('init'))) {
        console.log(`Line ${i+1}: ${l}`);
    }
});
