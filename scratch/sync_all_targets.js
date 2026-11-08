const fs = require('fs');
const path = require('path');

const files = ['index.html', 'style.css', 'js/gamma-40.js', 'js/hearth-button.js', 'js/app.js', 'js/audio-engine.js'];
const targets = ['www', 'ios/App/App/public'];

for (const file of files) {
    const src = file;
    const content = fs.readFileSync(src);
    for (const target of targets) {
        const dest = path.join(target, file);
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.writeFileSync(dest, content);
        console.log(`Copied ${src} -> ${dest}`);
    }
}
console.log('\nAll targets synced!');
