const fs = require('fs');
const lines = fs.readFileSync('js/app.js', 'utf8').split('\n');

for (let i = 17615; i < 17685 && i < lines.length; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
