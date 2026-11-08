const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const lines = html.split('\n');

let insideNoise = false;
lines.forEach((l, i) => {
    if (l.includes('id="viewNoise"')) insideNoise = true;
    if (l.includes('id="viewCR"')) insideNoise = false;
    if (insideNoise && (l.includes('40') || l.includes('gamma') || l.includes('Gamma'))) {
        console.log(`viewNoise line ${i+1}: ${l.trim()}`);
    }
});
