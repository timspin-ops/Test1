const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const regex = /id=["']masterTherapyToggle["'][^>]*>/g;
let m = regex.exec(html);
if (m) {
  console.log('masterTherapyToggle in html: ' + m[0]);
}

const reg2 = /masterTherapyToggle/g;
while ((m = reg2.exec(html)) !== null) {
  const line = html.substring(0, m.index).split('\n').length;
  console.log(`Line ${line}: ${html.substring(m.index - 30, m.index + 80).replace(/\n/g, ' ')}`);
}
