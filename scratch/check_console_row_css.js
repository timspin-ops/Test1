const fs = require('fs');

const css = fs.readFileSync('style.css', 'utf8');

const regex = /\.pitch-console-top-row\b[\s\S]*?\{[\s\S]*?\}/g;
let m;
while ((m = regex.exec(css)) !== null) {
  console.log(m[0]);
  console.log('---');
}
