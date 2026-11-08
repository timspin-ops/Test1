const fs = require('fs');
const path = require('path');

const filesToMirror = [
    'index.html',
    'style.css',
    'js/app.js',
    'js/gamma-40.js',
    'js/audio-engine.js'
];

const targetDirs = [
    path.resolve(__dirname, '..', 'www'),
    path.resolve(__dirname, '..', 'ios', 'App', 'App', 'public')
];

filesToMirror.forEach(relPath => {
    const srcPath = path.resolve(__dirname, '..', relPath);
    const content = fs.readFileSync(srcPath);

    targetDirs.forEach(dir => {
        const destPath = path.join(dir, relPath);
        fs.mkdirSync(path.dirname(destPath), { recursive: true });
        fs.writeFileSync(destPath, content);
        console.log(`Copied ${relPath} -> ${destPath}`);
    });
});

console.log('Mirroring complete!');
