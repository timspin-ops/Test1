const fs = require('fs');

['index.html', 'style.css', 'package.json', 'capacitor.config.json', 'js/app.js'].forEach(file => {
    if (!fs.existsSync(file)) return;
    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split('\n');
    console.log(`=== ${file} ===`);
    lines.forEach((l, i) => {
        if (/CortexWave/i.test(l)) {
            console.log(`${i+1}: ${l.trim()}`);
        }
    });
});
