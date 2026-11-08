const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

let pos = 0;
while ((pos = html.indexOf('← Relief', pos)) !== -1) {
    console.log('← Relief at', pos, ':', html.slice(pos - 50, pos + 50));
    pos += 10;
}

let p2 = 0;
while ((p2 = html.indexOf('&larr; Relief', p2)) !== -1) {
    console.log('&larr; Relief at', p2, ':', html.slice(p2 - 50, p2 + 50));
    p2 += 10;
}
