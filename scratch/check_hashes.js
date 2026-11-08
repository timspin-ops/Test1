const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function hash(p) {
  return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
}

const map = {
  'js/media/ocean-swell.mp3': 'Sound Samples/Ocean2 More swell.mp3',
  'js/media/ocean-waves.mp3': 'Sound Samples/Ocean 3 waves crashing.mp3',
  'js/media/forest-rain.mp3': 'Sound Samples/Forest rain 1.mp3',
  'js/media/waterfall.mp3': 'Sound Samples/Waterfall 1.mp3'
};

for (const [a, b] of Object.entries(map)) {
  const hA = hash(a);
  const hB = hash(b);
  console.log(`${a}: ${hA === hB ? 'IDENTICAL' : 'DIFFERENT'}`);
}
