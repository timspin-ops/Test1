const fs = require('fs');
const crypto = require('crypto');
const path = require('path');

function getHash(filePath) {
    const data = fs.readFileSync(filePath);
    return crypto.createHash('sha256').update(data).digest('hex');
}

const files = ['index.html', 'style.css', 'js/gamma-40.js', 'js/hearth-button.js', 'js/app.js', 'js/audio-engine.js'];
const roots = ['', 'www/', 'ios/App/App/public/'];

let allMatched = true;

files.forEach(file => {
    const rootHash = getHash(file);
    const wwwHash = getHash(path.join('www', file));
    const iosHash = getHash(path.join('ios', 'App', 'App', 'public', file));

    const match = (rootHash === wwwHash && rootHash === iosHash);
    console.log(`${file}: ${match ? '✓ MATCHED' : '✗ MISMATCH'}`);
    if (!match) {
        console.log(`  Root: ${rootHash}`);
        console.log(`  WWW:  ${wwwHash}`);
        console.log(`  iOS:  ${iosHash}`);
        allMatched = false;
    }
});

if (allMatched) {
    console.log(`\nALL ${files.length} FILES VERIFIED WITH 100% SHA-256 PARITY ACROSS ROOT, WWW, AND IOS!`);
} else {
    process.exit(1);
}
