const fs = require('fs');

const app = fs.readFileSync('js/app.js', 'utf8');
const lines = app.split('\n');

for (let i = 2050; i < 2130; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
