const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');
const lines = css.split('\n');

lines.forEach((l, i) => {
    if (l.includes('pitch-matched-summary-row')) {
        console.log(`style.css:${i+1}: ${l}`);
    }
});
