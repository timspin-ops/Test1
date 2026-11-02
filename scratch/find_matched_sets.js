const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');
const lines = app.split('\n');

lines.forEach((l, i) => {
    if (l.includes('.matched = true') || l.includes('primaryToneMatched = true') || l.includes('matched = Boolean') || l.includes('matched=true')) {
        console.log(`Line ${i+1}: ${l.trim()}`);
    }
});
