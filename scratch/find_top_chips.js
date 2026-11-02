const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');

function findFn(name) {
  const idx = app.indexOf(name);
  if (idx !== -1) {
    console.log(app.substring(idx, idx + 1000));
  } else {
    console.log('Not found: ' + name);
  }
}

findFn('updateTopStatusChips');
