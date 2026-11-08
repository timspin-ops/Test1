const fs = require('fs');
const lines = fs.readFileSync('js/app.js', 'utf8').split('\n');

for (let i = 17110; i < 17170; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
