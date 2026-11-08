const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const regex = /<select[^>]*id="([^"]+)"[^>]*>/g;
let match;
while ((match = regex.exec(html)) !== null) {
  console.log('Select ID:', match[1]);
}
