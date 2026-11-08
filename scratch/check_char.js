const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const sIdx = html.indexOf('Notch Fil');
console.log('Index of Notch Fil:', sIdx);
for (let i = sIdx; i < sIdx + 100; i++) {
    console.log(i, html.charCodeAt(i), JSON.stringify(html[i]));
}
