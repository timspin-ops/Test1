const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const start = html.indexOf('id="homeRecommendedTrack"');
console.log(html.slice(start - 200, start + 400));
