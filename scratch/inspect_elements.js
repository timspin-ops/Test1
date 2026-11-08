const fs = require('fs');

const indexHtml = fs.readFileSync('index.html', 'utf8');

// 1. Look for Advanced Acoustic CR Settings in index.html
console.log('--- CR Settings in index.html ---');
const crMatch = indexHtml.match(/Advanced Acoustic CR Settings[\s\S]{0,1000}/);
if (crMatch) {
  console.log(crMatch[0]);
}

// 2. Look for Frequency Fine-Tuner in index.html
console.log('--- Frequency Fine-Tuner in index.html ---');
const fineTunerMatch = indexHtml.match(/Frequency Fine-Tuner[\s\S]{0,1500}/);
if (fineTunerMatch) {
  console.log(fineTunerMatch[0]);
}

// 3. Look for CR Therapy Settings button click / blurb
console.log('--- CR Settings button in index.html ---');
const crBtnMatch = indexHtml.match(/id=["'][^"']*cr[^"']*["']/gi);
console.log('CR IDs:', crBtnMatch);
