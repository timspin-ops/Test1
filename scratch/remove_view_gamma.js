const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

const startMarker = '    <!-- =========================================================================\n         VIEW 8B: GAMMA 40 SENSORY STIMULATION (40 HZ WELLNESS MODE)';
const endMarker = '    <!-- =========================================================================\n         VIEW 9: HEARING CHECK & ACOUSTIC TRACKING TOOLS (DRILL DOWN)';

const sIdx = html.indexOf(startMarker);
const eIdx = html.indexOf(endMarker);

if (sIdx !== -1 && eIdx !== -1 && eIdx > sIdx) {
  html = html.substring(0, sIdx) + html.substring(eIdx);
  fs.writeFileSync('index.html', html, 'utf8');
  console.log('Successfully removed viewGamma40');
} else {
  console.error('Markers not found: sIdx=' + sIdx + ', eIdx=' + eIdx);
}
