const fs = require('fs');

const appJs = fs.readFileSync('js/app.js', 'utf8');
const lines = appJs.split('\n');

for (let i = 3205; i < 3245; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
