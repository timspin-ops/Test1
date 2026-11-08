const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const files = [
    'index.html',
    'style.css',
    'js/app.js',
    'js/audio-engine.js',
    'js/gamma-40.js',
    'js/hearth-button.js'
];

const targets = [
    'www',
    'ios/App/App/public'
];

targets.forEach(target => {
    files.forEach(file => {
        const src = path.join(__dirname, '..', file);
        const dest = path.join(__dirname, '..', target, file);
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.copyFileSync(src, dest);
    });
});

console.log('Synchronized all files to targets successfully.');
