const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const regex = /<header[\s\S]*?<\/header>/gi;
const headers = html.match(regex);
console.log('Headers:', headers ? headers.length : 0);
if (headers) {
  headers.forEach(h => console.log(h.substring(0, 500)));
}

console.log('--- Searching for status bar or top bar in index.html ---');
const lines = html.split('\n');
lines.forEach((l, i) => {
  if (l.toLowerCase().includes('status-bar') || l.toLowerCase().includes('topbar') || l.toLowerCase().includes('gamma') && l.toLowerCase().includes('dock') || l.toLowerCase().includes('gamma') && l.toLowerCase().includes('banner')) {
    console.log(`L${i+1}: ${l.trim()}`);
  }
});
