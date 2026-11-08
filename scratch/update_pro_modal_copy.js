const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

const proIdx = html.indexOf('id="tinieProModal"');
const proEnd = html.indexOf('</div>\n    </div>\n</div>', proIdx);

let proSection = html.substring(proIdx, proEnd + 25);
proSection = proSection.replace(
    '<strong>Acoustic CR Neuromodulation</strong>',
    '<strong>Rhythmic Tone Clusters (Acoustic CR)</strong>'
);
proSection = proSection.replace(
    'Coordinated acoustic tone sequences designed for auditory focus and neural sound habituation.',
    'Patterned acoustic sequences designed for auditory ease and sound habituation.'
);

html = html.substring(0, proIdx) + proSection + html.substring(proEnd + 25);
fs.writeFileSync('index.html', html, 'utf8');
console.log('tinieProModal copy updated!');
