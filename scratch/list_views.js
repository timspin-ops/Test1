const l = require('fs').readFileSync('index.html', 'utf8').split('\n');
console.log('lines', l.length);
l.forEach((x, i) => {
  if (/id="view[A-Za-z]+"|id="stickyAnalyzer"|<nav|class="bottom-nav/.test(x)) console.log((i + 1) + ': ' + x.trim().slice(0, 130));
});
