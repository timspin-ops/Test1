const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');
const lines = css.split('\n');
lines.forEach((l, i) => {
    if (l.includes('instant-therapy-grid') || l.includes('custom-preset-card') || l.includes('pro-pricing')) {
        console.log(`Line ${i+1}: ${l}`);
    }
});
