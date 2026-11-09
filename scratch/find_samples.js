const fs = require('fs');
const path = require('path');

function searchDir(dir, pattern, depth = 0) {
    if (depth > 3) return;
    try {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        for (const entry of entries) {
            const fullPath = path.join(dir, entry.name);
            if (pattern.test(entry.name)) {
                console.log('Found:', fullPath);
            }
            if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules' && entry.name !== 'DerivedData') {
                searchDir(fullPath, pattern, depth + 1);
            }
        }
    } catch (e) {
        // ignore
    }
}

console.log('Searching current dir and parent:');
searchDir('.', /sample|sound|audio/i);
searchDir('..', /sample|sound/i);
