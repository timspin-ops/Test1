const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');
for (let i = 2079; i < lines.length; i++) {
  if (lines[i].includes('class="app-view"') && !lines[i].includes('id="viewGamma40"')) {
    console.log('Next app-view at line ' + (i+1) + ': ' + lines[i]);
    break;
  }
}
