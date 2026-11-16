const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

const targets = ['hero-dial-center-layout', 'home-active-track-name', 'home-active-track-tagline', 'home-unmatched-prompt-row'];
for (const t of targets) {
    const r = new RegExp('[^{}]*\\.' + t + '[^{]*\\{[^}]+\\}', 'g');
    let m;
    while ((m = r.exec(css)) !== null) {
        if (m[0].includes('margin-left') && m[0].includes('-')) {
            console.log('--- FOUND ---');
            console.log(m[0]);
        }
    }
}
