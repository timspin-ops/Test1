const fs = require('fs');
const lines = fs.readFileSync('index.html', 'utf8').split('\n');
lines.forEach((line, idx) => {
    if (/\bdiagnos[a-z]*\b/i.test(line)) {
        console.log(`Line ${idx + 1}: ${line.trim()}`);
    }
});
