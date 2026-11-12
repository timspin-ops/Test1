const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const start = html.indexOf('VIEW 10: CLINICAL SCIENCE & DOCUMENTATION');
console.log(html.substring(start, start + 3000));
