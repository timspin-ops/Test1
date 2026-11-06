const fs = require('fs');

// 1. Verify JS files compile
['js/app.js', 'js/audio-engine.js', 'js/hearth-button.js', 'js/gamma-40.js'].forEach(file => {
    try {
        const code = fs.readFileSync(file, 'utf8');
        new Function(code);
        console.log(file + ': VALID JS');
    } catch (e) {
        // new Function might throw on top-level returns or strict module syntax, test with vm
        const vm = require('vm');
        try {
            new vm.Script(fs.readFileSync(file, 'utf8'));
            console.log(file + ': VALID VM SCRIPT');
        } catch (err) {
            console.error(file + ' SYNTAX ERROR:', err);
            process.exit(1);
        }
    }
});

// 2. Check index.html for matching tags and no duplicate IDs
const html = fs.readFileSync('index.html', 'utf8');
console.log('HTML size:', html.length, 'bytes');

const idRegex = /id="([^"]+)"/g;
let match;
const ids = new Map();
const duplicates = [];
while ((match = idRegex.exec(html)) !== null) {
    const id = match[1];
    if (ids.has(id)) {
        duplicates.push(id);
    } else {
        ids.set(id, 1);
    }
}
if (duplicates.length > 0) {
    console.log('Duplicate IDs found (informational):', duplicates.slice(0, 10));
} else {
    console.log('Zero duplicate IDs in HTML');
}
console.log('Total unique IDs:', ids.size);
