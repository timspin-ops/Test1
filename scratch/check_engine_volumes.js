const fs = require('fs');
const engine = fs.readFileSync('js/audio-engine.js', 'utf8');

function findMethods(name) {
  const idx = engine.indexOf(name);
  if (idx !== -1) {
    console.log('=== ' + name + ' ===');
    console.log(engine.slice(idx, idx + 800));
  } else {
    console.log('Not found:', name);
  }
}

findMethods('setNoiseVolume(');
findMethods('setCRVolume(');
findMethods('setBinauralVolume(');
