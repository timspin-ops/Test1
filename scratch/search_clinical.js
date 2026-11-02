const fs = require('fs');
const lines = fs.readFileSync('index.html', 'utf8').split('\n');
const terms = ['clinical', 'medical export', 'patient', 'therapy cure', 'treat tinnitus', 'cure tinnitus'];

lines.forEach((line, idx) => {
    terms.forEach(term => {
        if (new RegExp(term, 'i').test(line)) {
            // ignore disclaimers that say "is not a medical device" or "does not cure"
            if (!line.includes('not intended to') && !line.includes('does not') && !line.includes('not an FDA')) {
                console.log(`Line ${idx + 1} [${term}]: ${line.trim().substring(0, 100)}`);
            }
        }
    });
});
