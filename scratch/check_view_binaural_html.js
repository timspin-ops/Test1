const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');
let inside = false;
lines.forEach((l, i) => {
    if (l.includes('id="viewBinaural"')) inside = true;
    if (inside && l.includes('id="view') && !l.includes('id="viewBinaural"')) inside = false;
    if (inside && (l.includes('<input') || l.includes('toggle') || l.includes('Toggle'))) {
        console.log(i + 1, l);
    }
});
