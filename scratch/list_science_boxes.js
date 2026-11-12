const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const start = html.indexOf('id="viewAbout"');
const end = html.indexOf('<!-- ================================', start + 100);
const viewHtml = html.substring(start, end);
const re = /<!-- Box \d+: ([^>]+) -->/g;
let m;
while ((m = re.exec(viewHtml)) !== null) {
    console.log(m[0]);
}
