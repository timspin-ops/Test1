const fs = require('fs');
const engine = fs.readFileSync('js/audio-engine.js', 'utf8');

const regex = /startNoise\s*\([^)]*\)\s*\{/g;
let match;
while ((match = regex.exec(engine)) !== null) {
  console.log('Match at', match.index);
  console.log(engine.slice(match.index, match.index + 800));
}
