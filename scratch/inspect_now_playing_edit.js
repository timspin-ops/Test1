const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('btnNowPlayingEdit');
if (idx !== -1) {
  console.log(html.slice(idx - 100, idx + 400));
} else {
  console.log('Not found btnNowPlayingEdit');
  // search for pencil or edit
  html.split('\n').forEach((l, i) => {
    if (l.includes('Edit') || l.includes('edit') || l.includes('✏️')) {
      console.log((i + 1) + ':', l.trim().slice(0, 100));
    }
  });
}
