const fs = require('fs');
const code = fs.readFileSync('js/app.js', 'utf8');

const regex = /applyMixSettingsToSuite\s*\(/g;
let m;
while ((m = regex.exec(code)) !== null) {
  const line = code.substring(0, m.index).split('\n').length;
  console.log(`Line ${line}: ${code.substring(m.index - 50, m.index + 100).replace(/\n/g, ' ')}`);
}
