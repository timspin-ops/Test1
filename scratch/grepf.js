const fs = require('fs');
const file = process.argv[2];
const r = new RegExp(process.argv[3], 'i');
fs.readFileSync(file, 'utf8').split('\n').forEach((x, i) => {
  if (r.test(x)) console.log((i + 1) + ': ' + x.trim().slice(0, 130));
});
