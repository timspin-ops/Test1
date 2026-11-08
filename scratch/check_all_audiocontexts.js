const fs = require('fs');

function checkFile(name) {
  const code = fs.readFileSync(name, 'utf8');
  code.split('\n').forEach((l, i) => {
    if (l.includes('AudioContext') || l.includes('webkitAudioContext')) {
      console.log(`${name}:${i+1}: ${l.trim()}`);
    }
  });
}

checkFile('js/audio-engine.js');
checkFile('js/gamma-40.js');
checkFile('js/app.js');
