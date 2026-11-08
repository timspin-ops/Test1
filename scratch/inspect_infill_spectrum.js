const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');
const engine = fs.readFileSync('js/audio-engine.js', 'utf8');

function grepWord(content, name, file) {
  const lines = content.split('\n');
  lines.forEach((l, i) => {
    if (l.toLowerCase().includes(name.toLowerCase())) {
      console.log(file + ' ' + (i + 1) + ':', l.trim().slice(0, 100));
    }
  });
}

grepWord(src, 'infill', 'app.js');
grepWord(engine, 'infill', 'audio-engine.js');
grepWord(src, 'drawSpectrum', 'app.js');
grepWord(src, 'drawWaterfall', 'app.js');
