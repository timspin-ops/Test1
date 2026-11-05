const fs = require('fs');
const path = require('path');

// Measure average byte amplitude or frame energy
const dir = 'js/media';
const files = fs.readdirSync(dir);

console.log('--- AUDIO GAIN ANALYSIS ---');
files.forEach(f => {
  const p = path.join(dir, f);
  const buf = fs.readFileSync(p);
  // Scan samples after ID3 tag
  let sum = 0;
  let count = 0;
  for (let i = 2000; i < Math.min(buf.length, 500000); i += 2) {
    const s = buf.readInt16LE(i);
    sum += s * s;
    count++;
  }
  const rms = Math.sqrt(sum / count);
  console.log(`${f}: raw energy metric = ${rms.toFixed(1)}`);
});
