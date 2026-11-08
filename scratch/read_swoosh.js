const fs = require('fs');
const ae = fs.readFileSync('js/audio-engine.js', 'utf8');

const idx = ae.indexOf('playSwooshSound');
if (idx !== -1) {
  console.log(ae.substring(idx, idx + 1500));
} else {
  console.log('playSwooshSound not found in ae');
}
