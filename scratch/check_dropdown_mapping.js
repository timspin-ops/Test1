const fs = require('fs');

const html = fs.readFileSync('index.html', 'utf8');
const audioCode = fs.readFileSync('js/audio-engine.js', 'utf8');

// Extract files map from audio-engine.js
const match = audioCode.match(/const files = \{([\s\S]*?)\};/);
if (!match) {
  console.error('Could not find files object in audio-engine.js');
  process.exit(1);
}
const files = eval('({' + match[1] + '})');

// Extract options from index.html
const optMatches = [...html.matchAll(/<option[^>]*value="([^"]+)"[^>]*>(.*?)<\/option>/g)];
const noiseOptions = [];
let insideNoiseSelect = false;
html.split('\n').forEach(line => {
  if (line.includes('<select id="noiseType"')) insideNoiseSelect = true;
  if (insideNoiseSelect && line.includes('</select>')) insideNoiseSelect = false;
  if (insideNoiseSelect) {
    const m = line.match(/value="([^"]+)"/);
    if (m) {
      const textMatch = line.match(/>([^<]+)<\/option>/);
      noiseOptions.push({ value: m[1], text: textMatch ? textMatch[1].trim() : '' });
    }
  }
});

console.log('--- CHECKING NOISE SELECT OPTIONS ---');
noiseOptions.forEach(opt => {
  if (opt.value.startsWith('media-')) {
    const mappedFile = files[opt.value];
    const exists = mappedFile && fs.existsSync('js/media/' + mappedFile);
    console.log(`${opt.value}: mapped to "${mappedFile}" -> exists: ${exists} (${opt.text})`);
  } else {
    console.log(`${opt.value}: non-media option (${opt.text})`);
  }
});
