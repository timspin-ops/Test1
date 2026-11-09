const fs = require('fs');
const content = fs.readFileSync('js/app.js', 'utf8');
const lines = content.split('\n');
lines.forEach((l, i) => {
    if (l.includes('masterBinauralToggle') && (l.includes('addEventListener') || l.includes('forEach') || l.includes('change'))) {
        console.log(i + 1, l);
    }
});
