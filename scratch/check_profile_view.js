const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

let pos = 0;
while ((pos = html.indexOf('viewConsumerProfile', pos)) !== -1) {
  console.log(html.slice(Math.max(0, pos - 40), pos + 250).replace(/\n/g, ' '));
  pos += 19;
}
