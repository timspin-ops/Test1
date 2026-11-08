const fs = require('fs');
const files = ['js/app.js', 'js/audio-engine.js', 'js/gamma-40.js'];

files.forEach(file => {
    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split('\n');
    lines.forEach((l, i) => {
        if (l.includes('localStorage.setItem')) {
            console.log(`${file}:${i+1}: ${l.trim()}`);
        }
    });
});
