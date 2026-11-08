const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

const regex = /\.consumer-settings[^{]*\{[^}]*\}/g;
let m;
while ((m = regex.exec(css)) !== null) {
    console.log(m[0]);
}

const toggleRegex = /\.settings-row-toggle[^{]*\{[^}]*\}/g;
while ((m = toggleRegex.exec(css)) !== null) {
    console.log(m[0]);
}

const iosRegex = /\.ios-[^{]*\{[^}]*\}/g;
while ((m = iosRegex.exec(css)) !== null) {
    console.log(m[0]);
}
