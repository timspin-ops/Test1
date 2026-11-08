const fs = require('fs');
const eng = fs.readFileSync('js/audio-engine.js', 'utf8');
const lines = eng.split('\n');
lines.forEach((l, i) => {
    if (/tinie/i.test(l)) {
        console.log(i + 1, l.trim());
    }
});
