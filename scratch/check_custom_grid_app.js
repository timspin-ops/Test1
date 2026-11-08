const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');
const lines = app.split('\n');
lines.forEach((l, i) => {
    if (l.includes('userCustomPresetsGrid')) {
        console.log(`js/app.js line ${i+1}: ${l}`);
    }
});
