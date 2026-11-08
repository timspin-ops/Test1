const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

let pos = 0;
while ((pos = html.indexOf('viewReliefNow', pos)) !== -1) {
    console.log(html.slice(Math.max(0, pos - 40), Math.min(html.length, pos + 100)).replace(/\n/g, ' '));
    pos += 20;
}
