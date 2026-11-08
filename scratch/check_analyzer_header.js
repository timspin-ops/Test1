const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

// Find stickyAnalyzer or visualizer header
let pos = 0;
while ((pos = html.indexOf('stickyAnalyzer', pos)) !== -1) {
    console.log(html.slice(pos, pos + 800));
    pos += 50;
}
