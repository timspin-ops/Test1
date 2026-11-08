const fs = require('fs');

const eng = fs.readFileSync('js/audio-engine.js', 'utf8');

const regex = /playSeamlessAudioLoop[\s\S]*?\n    \}/;
const m = eng.match(regex);
if (m) console.log(m[0]);

const regex2 = /files = \{[\s\S]*?\};/;
const m2 = eng.match(regex2);
if (m2) console.log(m2[0]);
