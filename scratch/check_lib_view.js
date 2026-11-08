const fs = require('fs');
const lines = fs.readFileSync('js/app.js', 'utf8').split('\n');

for (let i = 17500; i < 17580 && i < lines.length; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
