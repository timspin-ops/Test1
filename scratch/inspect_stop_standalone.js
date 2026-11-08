const fs = require('fs');

const eng = fs.readFileSync('js/audio-engine.js', 'utf8');

const m = eng.match(/stopStandaloneMediaAudio\s*\([^)]*\)\s*\{[\s\S]*?\n    \}/);
if (m) console.log(m[0]);
