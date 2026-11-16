const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

const regex = /(?:^|\})([^{]+)\{([^}]+)\}/g;
let m;
while ((m = regex.exec(css)) !== null) {
    const sel = m[1].trim();
    const body = m[2];
    if (sel.includes('.container') || sel.includes('body.consumer-mode')) {
        console.log('=== ' + sel + ' ===');
        console.log(body.replace(/\s+/g, ' ').trim());
    }
}
