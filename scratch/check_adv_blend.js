const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const sIdx = html.indexOf('advBlend');
console.log('advBlend at:', sIdx);
if (sIdx !== -1) {
    console.log(html.slice(sIdx - 300, sIdx + 1500));
}
