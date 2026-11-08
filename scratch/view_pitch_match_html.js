const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const start = html.indexOf('id="viewPitchMatch"');
const end = html.indexOf('<!-- =========================================================================\n         VIEW 4:');
console.log(html.substring(start, end).substring(0, 3000));
