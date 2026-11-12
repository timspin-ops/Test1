const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const start = html.indexOf('id="viewAbout"');
const end = html.indexOf('<!-- Box 3: Plain-English Soundscape & Noise Decoder -->', start);
console.log(html.substring(start, end));
