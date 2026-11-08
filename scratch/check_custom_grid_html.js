const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const lines = html.split('\n');
lines.forEach((l, i) => {
    if (l.includes('userCustomPresetsGrid') || l.includes('userCustomPresetsSection')) {
        console.log(`index.html line ${i+1}: ${l}`);
    }
});
