const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

function viewContent(id) {
  const p = html.indexOf(`id="${id}"`);
  console.log(`=== View ${id} ===`);
  console.log(html.slice(p, p + 2000));
}

viewContent('viewFindMySound');
viewContent('viewProfile');
