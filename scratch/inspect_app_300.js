const fs = require('fs');

const appJs = fs.readFileSync('js/app.js', 'utf8');
const lines = appJs.split('\n');

for (let i = 300; i < 450; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
