const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const lines = html.split('\n');

lines.forEach((l, i) => {
    if (l.includes('id="viewGamma40"') || (i > 1570 && i < 1720)) {
        console.log(`index.html:${i+1}: ${l.trim().substring(0, 110)}`);
    }
});
