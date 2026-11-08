const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const app = fs.readFileSync('js/app.js', 'utf8');

const terms = ['cure', 'curing', 'treat', 'treating', 'treatment', 'patient', 'patients', 'diagnosis', 'diagnostic', 'clinical medical report'];

function searchFile(content, filename) {
  const lines = content.split('\n');
  lines.forEach((l, i) => {
    terms.forEach(term => {
      const regex = new RegExp(`\\b${term}\\b`, 'i');
      if (regex.test(l)) {
        // filter out disclaimers like "does not cure or treat"
        if (!l.includes('does not') && !l.includes('not intended to') && !l.includes('not an FDA') && !l.includes('Peer-Reviewed')) {
          console.log(`${filename}:${i+1} [${term}]: ${l.trim().substring(0, 120)}`);
        }
      }
    });
  });
}

searchFile(html, 'index.html');
searchFile(app, 'app.js');
