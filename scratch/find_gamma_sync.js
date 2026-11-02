const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');
const gamma = fs.readFileSync('js/gamma-40.js', 'utf8');

function findMentions(name, content, filename) {
  const lines = content.split('\n');
  lines.forEach((line, i) => {
    if (line.includes(name)) {
      console.log(`${filename}:${i+1}: ${line.trim()}`);
    }
  });
}

console.log('--- dockChipGamma ---');
findMentions('dockChipGamma', app, 'app.js');
findMentions('dockChipGamma', gamma, 'gamma-40.js');

console.log('--- dockStatusGamma ---');
findMentions('dockStatusGamma', app, 'app.js');
findMentions('dockStatusGamma', gamma, 'gamma-40.js');

console.log('--- btnGamma40Stop ---');
findMentions('btnGamma40Stop', app, 'app.js');
findMentions('btnGamma40Stop', gamma, 'gamma-40.js');

console.log('--- btnGamma40Start ---');
findMentions('btnGamma40Start', app, 'app.js');
findMentions('btnGamma40Start', gamma, 'gamma-40.js');
