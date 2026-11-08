const fs = require('fs');
const ae = fs.readFileSync('js/audio-engine.js', 'utf8');
const app = fs.readFileSync('js/app.js', 'utf8');
const gamma = fs.readFileSync('js/gamma-40.js', 'utf8');

function searchSuspend(code, name) {
  code.split('\n').forEach((l, i) => {
    if (l.includes('suspend')) console.log(`${name}:${i+1}: ${l.trim()}`);
  });
}

searchSuspend(ae, 'audio-engine.js');
searchSuspend(app, 'app.js');
searchSuspend(gamma, 'gamma-40.js');
