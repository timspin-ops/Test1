const fs = require('fs');
const lines = fs.readFileSync('style.css', 'utf8').split('\n');

for (let i = 2460; i < 2520; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
