const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
html.split('\n').forEach((l, idx) => {
  if (l.includes('id="viewSettings"') || l.includes('data-view="viewSettings"') || l.includes('Settings') && (l.includes('id=') || l.includes('class="app-view"'))) {
    console.log(`${idx + 1}: ${l.trim()}`);
  }
});
