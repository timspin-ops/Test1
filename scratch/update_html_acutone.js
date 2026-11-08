const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

// 1. Rebrand Sonora -> AcuTone
html = html.replace(/<title>Sonora: Acoustic Soundscape & Wellness Companion<\/title>/, '<title>AcuTone: Acoustic Soundscape & Wellness Companion</title>');
html = html.replace(/<h1 class="consumer-logo">Sonora<\/h1>/, '<h1 class="consumer-logo">AcuTone</h1>');
html = html.replace(/Sonora starts with comforting sound masking/g, 'AcuTone starts with comforting sound masking');
html = html.replace(/Peace time is the total time Sonora sound/g, 'Peace time is the total time AcuTone sound');
html = html.replace(/Why Sonora Was Built/g, 'Why AcuTone Was Built');
html = html.replace(/"I built Sonora out of personal necessity/g, '"I built AcuTone out of personal necessity');
html = html.replace(/Sonora is an acoustic comfort/g, 'AcuTone is an acoustic comfort');
html = html.replace(/<strong>✓ How Sonora Helps:<\/strong>/g, '<strong>✓ How AcuTone Helps:</strong>');
html = html.replace(/Sonora gives your auditory brain/g, 'AcuTone gives your auditory brain');
html = html.replace(/📘 How to Use Sonora/g, '📘 How to Use AcuTone');
html = html.replace(/Sonora gives you both independent tone matching/g, 'AcuTone gives you both independent tone matching');
html = html.replace(/Sonora incorporates five established clinical acoustic mechanisms:/g, 'AcuTone incorporates five established clinical acoustic mechanisms:');
html = html.replace(/Sonora uses S-curve frequency trajectories/g, 'AcuTone uses S-curve frequency trajectories');
html = html.replace(/Sonora is engineered from the ground up/g, 'AcuTone is engineered from the ground up');
html = html.replace(/Sonora functions completely without internet access/g, 'AcuTone functions completely without internet access');
html = html.replace(/Sonora is a non-medical acoustic comfort/g, 'AcuTone is a non-medical acoustic comfort');
html = html.replace(/data-brand="sonora"/g, 'data-brand="acutone"');
html = html.replace(/Unlock Sonora Pro™/g, 'Unlock AcuTone Pro™');
html = html.replace(/<!-- Sonora Membership/g, '<!-- AcuTone Membership');
html = html.replace(/what Sonora uses in your therapy/g, 'what AcuTone uses in your therapy');
html = html.replace(/so Sonora can automatically restore balance/g, 'so AcuTone can automatically restore balance');
html = html.replace(/Sonora has generated a personalized compensation EQ curve/g, 'AcuTone has generated a personalized compensation EQ curve');
html = html.replace(/Welcome to Sonora/g, 'Welcome to AcuTone');
html = html.replace(/Sonora is a personalized acoustic comfort/g, 'AcuTone is a personalized acoustic comfort');
html = html.replace(/Sonora is an acoustic relaxation/g, 'AcuTone is an acoustic relaxation');
html = html.replace(/Sonora Settings/g, 'AcuTone Settings');
html = html.replace(/Sonora Pro™ Full Access/g, 'AcuTone Pro™ Full Access');
html = html.replace(/Sonora uses acoustic habituation/g, 'AcuTone uses acoustic habituation');

// 2. Add The Kailash Path to #noiseType select options at the top
const kailashOption = '<option value="media-kailash-path">🏔️ The Kailash Path (Mountain Ambient)</option>\n                                ';
if (!html.includes('media-kailash-path')) {
  html = html.replace(
    '<optgroup label="Natural Field Recordings (Real Sound)">\n                                ',
    '<optgroup label="Natural Field Recordings (Real Sound)">\n                                ' + kailashOption
  );
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('Successfully updated index.html for AcuTone and added The Kailash Path!');
