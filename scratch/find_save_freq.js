const fs = require('fs');
const files = ['js/app.js', 'js/audio-engine.js', 'js/gamma-40.js', 'index.html'];

files.forEach(f => {
    const content = fs.readFileSync(f, 'utf8');
    const lines = content.split('\n');
    lines.forEach((l, i) => {
        if (l.includes('saveFreq')) {
            console.log(`${f}:${i+1}: ${l.trim()}`);
        }
    });
});
