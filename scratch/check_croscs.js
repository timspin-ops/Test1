const fs = require('fs');
const content = fs.readFileSync('js/audio-engine.js', 'utf8');
const lines = content.split('\n');
lines.forEach((l, i) => {
    if (l.includes('crOscs')) console.log(i + 1, l);
});
