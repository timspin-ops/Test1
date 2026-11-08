const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');
const lines = app.split('\n');
lines.forEach((l, i) => {
    if (l.includes('validatePromoCode(')) {
        console.log(`Line ${i+1}: ${l}`);
        console.log(lines.slice(i, i + 25).join('\n'));
    }
});
