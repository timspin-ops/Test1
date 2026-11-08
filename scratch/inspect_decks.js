const fs = require('fs');

const indexHtml = fs.readFileSync('index.html', 'utf8');

// Fine-tuner section
const startFT = indexHtml.indexOf('pitch-top-deck-single');
console.log('=== Fine-Tuner Deck (first 3000 chars) ===');
console.log(indexHtml.slice(startFT, startFT + 3000));

// CR Settings section
const startCR = indexHtml.indexOf('cr-advanced-dropdowns-grid');
console.log('=== CR Settings (first 2500 chars) ===');
console.log(indexHtml.slice(startCR, startCR + 2500));
