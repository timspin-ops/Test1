const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');
const lines = app.split('\n');

lines.forEach((l, i) => {
    if (l.includes('gateTherapySuite') || l.includes('gateInstantRelief') || l.includes('gateSleep') || l.includes('gateAssessment') || l.includes('gateAbout') || l.includes('gateGamma40')) {
        console.log(`Line ${i+1}: ${l.trim()}`);
    }
});
