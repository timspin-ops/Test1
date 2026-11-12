const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');
const lines = app.split('\n');
lines.forEach((l, i) => {
    if (l.includes('homeSleepTimerPill') || l.includes('homeSleepTimerLabel')) {
        console.log(`${i+1}: ${l.trim()}`);
    }
});
