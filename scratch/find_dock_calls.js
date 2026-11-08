const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');
const gamma = fs.readFileSync('js/gamma-40.js', 'utf8');

function findCalls(name, code, fn) {
  const lines = code.split('\n');
  lines.forEach((l, i) => {
    if (l.includes(name)) console.log(`${fn}:${i+1}: ${l.trim()}`);
  });
}

console.log('--- updateMasterAudioDockUI calls ---');
findCalls('updateMasterAudioDockUI', app, 'app.js');
findCalls('updateMasterAudioDockUI', gamma, 'gamma-40.js');
