const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const matches = [...html.matchAll(/Acoustic CR Neuromodulation/gi)];
console.log('Matches found:', matches.length);
for (const m of matches) {
    const idx = m.index;
    console.log(html.substring(idx - 40, idx + 60));
}
