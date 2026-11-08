const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');
lines.forEach((l, i) => {
  if (l.includes('id="viewTherapySuite"')) {
    console.log('viewTherapySuite at line ' + (i+1));
  }
});
