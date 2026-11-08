const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const pos = html.indexOf('consumerProfileHeadline');
console.log(html.slice(pos - 100, pos + 200));
