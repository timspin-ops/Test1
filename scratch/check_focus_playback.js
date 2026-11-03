const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');

function searchCode(needle) {
  let pos = 0;
  console.log('=== Matches for:', needle);
  while ((pos = js.indexOf(needle, pos)) !== -1) {
    console.log(js.slice(Math.max(0, pos-40), pos+200).replace(/\n/g, ' '));
    pos += needle.length;
  }
}

searchCode("toggleHearthPlayback");
searchCode("startActiveHearthTrack");
searchCode("atmosphere === 'focus'");
