const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');
const gamma = fs.readFileSync('js/gamma-40.js', 'utf8');
const ae = fs.readFileSync('js/audio-engine.js', 'utf8');

function checkFile(code, name) {
  code.split('\n').forEach((l, i) => {
    if (l.includes('stopAll')) console.log(`${name}:${i+1}: ${l.trim()}`);
  });
}

checkFile(app, 'app.js');
checkFile(gamma, 'gamma-40.js');
checkFile(ae, 'audio-engine.js');
