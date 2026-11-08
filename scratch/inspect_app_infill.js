const fs = require('fs');

const appJs = fs.readFileSync('js/app.js', 'utf8');
const lines = appJs.split('\n');

for (let i = 14515; i < 14595; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
