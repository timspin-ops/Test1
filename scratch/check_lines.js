const fs = require('fs');
const lines = fs.readFileSync('style.css', 'utf8').split('\n');

for (let i = 11480; i < 11540; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
