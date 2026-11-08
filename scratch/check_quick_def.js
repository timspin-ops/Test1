const fs = require('fs');
const lines = fs.readFileSync('js/app.js', 'utf8').split('\n');

for (let i = 16258; i < 16320; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
