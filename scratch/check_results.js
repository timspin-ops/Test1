const fs = require('fs');
const lines = fs.readFileSync('js/app.js', 'utf8').split('\n');

for (let i = 16900; i < 16980; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
