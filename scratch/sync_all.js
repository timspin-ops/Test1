const fs = require('fs');
const path = require('path');

const files = ['index.html', 'style.css', 'js/gamma-40.js', 'js/hearth-button.js', 'js/app.js', 'js/audio-engine.js'];
const targets = ['www', 'ios/App/App/public'];

files.forEach(f => {
  const content = fs.readFileSync(f);
  targets.forEach(t => {
    const dest = path.join(t, f);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, content);
  });
  console.log('Synced:', f);
});
console.log('Sync complete.');
