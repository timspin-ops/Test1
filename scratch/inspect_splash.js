const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const start = html.indexOf('id="auraliteSplashScreen"');
console.log(html.substring(start - 40, start + 1200));
