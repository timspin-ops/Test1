const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function hashFile(p) {
    const data = fs.readFileSync(p);
    return crypto.createHash('sha256').update(data).digest('hex');
}

const files = [
    'index.html',
    'style.css',
    'js/app.js',
    'js/audio-engine.js',
    'js/gamma-40.js',
    'js/hearth-button.js'
];

let allMatched = true;

files.forEach(f => {
    const rootHash = hashFile(path.join(__dirname, '..', f));
    const wwwHash = hashFile(path.join(__dirname, '..', 'www', f));
    const iosHash = hashFile(path.join(__dirname, '..', 'ios/App/App/public', f));

    if (rootHash === wwwHash && rootHash === iosHash) {
        console.log(`[OK] ${f}: SHA-256 match (${rootHash.slice(0, 10)}...)`);
    } else {
        console.error(`[MISMATCH] ${f}: root=${rootHash.slice(0, 8)}, www=${wwwHash.slice(0, 8)}, ios=${iosHash.slice(0, 8)}`);
        allMatched = false;
    }
});

// Check capacitor.config.json appId
const cap = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'capacitor.config.json'), 'utf8'));
console.log('capacitor.config.json appId:', cap.appId);
if (cap.appId !== 'com.timsp.tinie') {
    console.error('ERROR: appId is not com.timsp.tinie');
    allMatched = false;
}

if (allMatched) {
    console.log('ALL PARITY CHECKS PASSED PERFECTLY!');
} else {
    process.exit(1);
}
