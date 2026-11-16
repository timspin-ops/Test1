const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');
const lines = css.split('\n');
lines.forEach((l, i) => {
    if (l.includes('module-setting-row-1line') || l.includes('setting-row-select') || l.includes('cr-1row-settings-list')) {
        console.log(`${i+1}: ${l.trim()}`);
    }
});
