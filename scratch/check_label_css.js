const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

const regex = /[^{}]*label[^{]*\{[^}]*\}/gi;
let m;
while ((m = regex.exec(css)) !== null) {
    if (m[0].includes('width') || m[0].includes('flex') || m[0].includes('display')) {
        console.log(m[0].trim());
    }
}
