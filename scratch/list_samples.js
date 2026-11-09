const fs = require('fs');
const path = require('path');

function listAll(dir) {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const e of entries) {
        const full = path.join(dir, e.name);
        if (e.isDirectory()) {
            console.log('[DIR] ', full);
            listAll(full);
        } else {
            const stats = fs.statSync(full);
            console.log(`[FILE] ${full} (${(stats.size / 1024 / 1024).toFixed(2)} MB)`);
        }
    }
}

console.log('=== Contents of Sound Samples ===');
listAll('Sound Samples');

console.log('\n=== Contents of js/media ===');
listAll('js/media');
