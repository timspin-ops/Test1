const fs = require('fs');

const eng = fs.readFileSync('js/audio-engine.js', 'utf8');

const m1 = eng.match(/stopNoise\s*\([^)]*\)\s*\{[\s\S]*?\n    \}/);
if (m1) console.log(m1[0]);

const m2 = eng.match(/stopCRTherapy\s*\([^)]*\)\s*\{[\s\S]*?\n    \}/);
if (m2) console.log(m2[0]);
