const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');

function findOccurrences(needle) {
  let pos = 0;
  console.log('=== Matches for:', needle);
  while ((pos = js.indexOf(needle, pos)) !== -1) {
    console.log(js.slice(Math.max(0, pos - 50), pos + 250).replace(/\n/g, ' '));
    pos += needle.length;
  }
}

findOccurrences('analyzerResizeGrip');
findOccurrences('analyzerSplitGrip');
findOccurrences('stickyAnalyzer');
