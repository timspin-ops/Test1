const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');
const lines = app.split('\n');
lines.forEach((l, i) => {
    if (l.includes('hearthLabel') && l.includes('textContent')) {
        console.log((i+1) + ': ' + l.trim());
    }
    if (l.includes("label.textContent = 'Play'") || l.includes("label.textContent = 'Pause'")) {
        console.log((i+1) + ': ' + l.trim());
    }
});
