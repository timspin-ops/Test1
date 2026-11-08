const fs = require('fs');

fs.readdirSync('js').forEach(file => {
  if (file.endsWith('.js')) {
    const content = fs.readFileSync(`js/${file}`, 'utf8');
    if (content.includes('tabTone0') || content.includes('pitchToneSelectorTabs') || content.includes('matchToneBtn')) {
      console.log(`Found in js/${file}`);
    }
  }
});
