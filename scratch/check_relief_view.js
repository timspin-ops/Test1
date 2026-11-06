const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const reliefStart = html.indexOf('id=\"viewReliefNow\"');
console.log(html.slice(reliefStart - 200, reliefStart + 500));
