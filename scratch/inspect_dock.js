const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const dockIndex = html.indexOf('masterAudioDock');
if (dockIndex !== -1) {
  console.log(html.substring(dockIndex, dockIndex + 2500));
}
