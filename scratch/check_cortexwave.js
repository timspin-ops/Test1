const fs = require('fs');

const files = ['index.html', 'style.css', 'js/app.js', 'package.json', 'capacitor.config.json'];

files.forEach(file => {
    if (fs.existsSync(file)) {
        const content = fs.readFileSync(file, 'utf8');
        const matches = (content.match(/CortexWave/gi) || []).length;
        console.log(`${file}: ${matches} mentions of CortexWave`);
    }
});
