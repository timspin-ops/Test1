const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

const regex = /\.analyzer-top[^{]*\{[^}]*\}/g;
let m;
while ((m = regex.exec(css)) !== null) {
    console.log(m[0]);
}
