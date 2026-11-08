const fs = require('fs');
const lines = fs.readFileSync('js/app.js', 'utf8').split('\n');

for (let i = 2760; i < 2810; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
