const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const lines = html.split('\n');
lines.forEach((l, idx) => {
  if (l.includes('id="viewAbout"') || l.includes('id="consumerSettingsModal"') || l.includes('Stress-Tinnitus') || l.includes('How It Works') || l.includes('Medical & Wellness') || l.includes('How to Use AcuTone') || l.includes('viewSettings') || l.includes('consumerSettings')) {
    console.log(`${idx + 1}: ${l.trim()}`);
  }
});
