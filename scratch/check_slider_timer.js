const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const lines = html.split('\n');
lines.forEach((l, i) => {
    if (l.includes('masterVolumeSlider') || l.includes('45 min') || (l.includes('vol') && l.includes('timer'))) {
        console.log(`${i+1}: ${l.trim()}`);
    }
});
