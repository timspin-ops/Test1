const fs = require('fs');
const content = fs.readFileSync('js/audio-engine.js', 'utf8');
const lines = content.split('\n');
lines.forEach((l, i) => {
    if (l.includes('playNextCRTone') || l.includes('crToneTimer') || l.includes('startCRTherapy')) {
        console.log(i + 1, l);
    }
});
