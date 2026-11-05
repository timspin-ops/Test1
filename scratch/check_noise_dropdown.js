const fs = require('fs');
const cp = require('child_process');

try {
  // Let's see what was added to index.html around noiseType
  const html = fs.readFileSync('index.html', 'utf8');
  const start = html.indexOf('<select id="noiseType"');
  const end = html.indexOf('</select>', start);
  console.log(html.substring(start, end + 9));
} catch(e) {
  console.error(e);
}
