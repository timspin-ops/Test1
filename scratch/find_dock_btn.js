const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8').split('\n');

app.forEach((line, i) => {
  if (line.includes('dockMasterPlayBtn')) {
    console.log(`${i+1}: ${line}`);
  }
});
