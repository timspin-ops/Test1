const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');

const lines = js.split('\n');
lines.forEach((l, i) => {
    if (l.includes('renderHomeRecommendations') || l.includes('home-rec-card') || l.includes('relief-pct')) {
        console.log((i+1) + ': ' + l.slice(0, 100));
    }
});
