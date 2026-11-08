const fs = require('fs');

const indexHtml = fs.readFileSync('index.html', 'utf8');

['viewCR', 'crPanel', 'crAdvancedDrawer', 'btnPresetCR', 'dockChipCR'].forEach(id => {
  const pos = indexHtml.indexOf(id);
  if (pos !== -1) {
    console.log(`=== ${id} ===`);
    console.log(indexHtml.substring(pos - 100, pos + 400));
  }
});
