const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function sha256(filePath) {
    const data = fs.readFileSync(filePath);
    return crypto.createHash('sha256').update(data).digest('hex');
}

const files = [
    'index.html',
    'style.css',
    'js/app.js',
    'js/audio-engine.js',
    'js/hearth-button.js'
];

let allMatch = true;
files.forEach(f => {
    const rootHash = sha256(f);
    const wwwHash = sha256(path.join('www', f));
    const iosHash = sha256(path.join('ios/App/App/public', f));

    const match = (rootHash === wwwHash && rootHash === iosHash);
    console.log(`${f}: ${match ? 'MATCH (100% byte identical)' : 'MISMATCH'}`);
    if (!match) allMatch = false;
});

if (allMatch) {
    console.log('\nAll targets have 100% byte-for-byte parity!');
} else {
    process.exit(1);
}
