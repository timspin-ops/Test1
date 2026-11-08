const fs = require('fs');

const appJs = fs.readFileSync('js/app.js', 'utf8');
const lines = appJs.split('\n');

for (let i = 1120; i < 1170; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
