const fs = require('fs');

const css = fs.readFileSync('style.css', 'utf8');

const regex = /\.play-stepper-center\b[^{]*\{[^}]*\}/g;
let m;
while ((m = regex.exec(css)) !== null) {
  console.log(m[0]);
}

const regex2 = /\.tone-step-subgroup\b[^{]*\{[^}]*\}/g;
while ((m = regex2.exec(css)) !== null) {
  console.log(m[0]);
}
