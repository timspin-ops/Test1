const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');
const lines = app.split('\n');
lines.forEach((l, i) => {
    if (/quickSleepTimer/i.test(l) || /btnQuickSleepTimer/i.test(l)) {
        console.log(`${i+1}: ${l.trim()}`);
    }
});
