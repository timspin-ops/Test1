const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

const regex = /(?:^|\})([^{]+)\{([^}]+)\}/g;
let m;
while ((m = regex.exec(css)) !== null) {
    const sel = m[1].trim();
    if (sel.includes('home-journey-card') || sel.includes('journeys-carousel')) {
        console.log('=== ' + sel + ' ===');
        console.log(m[2].replace(/\s+/g, ' ').trim());
    }
}
