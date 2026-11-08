const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');
const html = fs.readFileSync('index.html', 'utf8');

function search(file, name, regex) {
  console.log(`=== Matches in ${name} ===`);
  let m;
  while ((m = regex.exec(file)) !== null) {
    console.log(`Pos ${m.index}: ${m[0]}`);
    console.log(file.slice(Math.max(0, m.index - 50), m.index + 200).replace(/\n/g, ' '));
  }
}

search(js, 'app.js', /visualizerResize|initVisualizerResize|waterfallResizer|visualizer-resizer|visResizer/gi);
search(html, 'index.html', /visualizer-resizer|waterfall-resizer|spectrum-resizer|resizer/gi);
