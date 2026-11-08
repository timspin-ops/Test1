const fs = require('fs');

const wwwHtml = fs.readFileSync('www/index.html', 'utf8');
const lines = wwwHtml.split('\n');

for (let i = 680; i < 750; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
