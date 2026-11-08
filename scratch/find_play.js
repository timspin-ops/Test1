const fs = require('fs');
const code = fs.readFileSync('js/app.js', 'utf8');

console.log('Includes playConsumerTrack:', code.includes('playConsumerTrack'));
console.log('Includes playConsumerNoiseWithNotch:', code.includes('playConsumerNoiseWithNotch'));

const lines = code.split('\n');
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('playConsumer')) {
    console.log(`Line ${i+1}: ${lines[i].trim()}`);
  }
}
