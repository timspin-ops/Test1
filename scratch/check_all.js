const fs = require('fs');

['style.css', 'js/audio-engine.js', 'js/gamma-40.js', 'js/hearth-button.js'].forEach(file => {
    console.log('=== ' + file + ' ===');
    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split('\n');
    lines.forEach((l, i) => {
        if (/tinie/i.test(l)) {
            console.log((i + 1) + ': ' + l.trim());
        }
    });
});
