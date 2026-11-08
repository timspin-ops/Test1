const fs = require('fs');
const code = fs.readFileSync('js/app.js', 'utf8');

const lines = code.split('\n');
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('masterTherapyToggle')) {
    console.log(`Line ${i+1}: ${lines[i].trim()}`);
  }
}
