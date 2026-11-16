const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');

const lines = js.split('\n');
lines.forEach((l, i) => {
    if (l.includes('hearthActionIcon') || l.includes('hearthLabel') || l.includes('updateHearthButtonUI')) {
        console.log((i+1) + ': ' + l.slice(0, 100));
    }
});
