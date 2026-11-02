const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const app = fs.readFileSync('js/app.js', 'utf8');
const css = fs.readFileSync('style.css', 'utf8');
const gamma = fs.readFileSync('js/gamma-40.js', 'utf8');

console.log('--- Checking Item 10 implementations ---');
console.log('pitchMatchedSummaryRow in index.html:', html.includes('pitchMatchedSummaryRow'));
console.log('pitchMatchPromptModal in index.html:', html.includes('pitchMatchPromptModal'));
console.log('pitch-matched-summary-row in style.css:', css.includes('pitch-matched-summary-row'));
console.log('hasMatchedAtLeastOneTone in app.js:', app.includes('hasMatchedAtLeastOneTone'));
console.log('requirePitchMatchGate in app.js:', app.includes('requirePitchMatchGate'));
console.log('syncPitchMatchedSummaryUI in app.js:', app.includes('syncPitchMatchedSummaryUI'));
console.log('requirePitchMatchGate in gamma-40.js:', gamma.includes('requirePitchMatchGate'));
