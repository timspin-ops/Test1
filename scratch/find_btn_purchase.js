const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');
const lines = app.split('\n');
lines.forEach((l, i) => {
    if (l.includes('btnProPurchase') || l.includes('tinieProModal')) {
        console.log(`Line ${i+1}: ${l}`);
    }
});
