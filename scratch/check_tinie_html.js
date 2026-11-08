const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const lines = html.split('\n');
lines.forEach((l, i) => {
    if (/tinie/i.test(l)) {
        console.log(`${i + 1}: ${l.trim()}`);
    }
});
