const fs = require('fs');
const code = fs.readFileSync('js/app.js', 'utf8');

const regex = /else if \(presetKey === ['"]([^'"]+)['"]\)/g;
let m;
const presets = [];
while ((m = regex.exec(code)) !== null) {
  presets.push(m[1]);
}
console.log('Presets found:', presets);

// Check if crToggle.checked is set to true anywhere in applyInstantTherapyPreset
const lines = code.split('\n');
for (let i = 7680; i < 8060; i++) {
  if (lines[i].includes('crToggle') && lines[i].includes('true')) {
    console.log(`Line ${i+1}: ${lines[i]}`);
  }
}
