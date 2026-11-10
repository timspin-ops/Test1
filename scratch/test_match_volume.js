const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const js = fs.readFileSync('js/app.js', 'utf8');
const css = fs.readFileSync('style.css', 'utf8');

console.log('1. analogVolumeSlider in HTML:', html.includes('id="analogVolumeSlider"'));
console.log('2. detailedVolumeSlider in HTML:', html.includes('id="detailedVolumeSlider"'));
console.log('3. pitchMatchingDeck info button in HTML:', html.includes('data-setting-info="pitchMatchingDeck"'));
console.log('4. crVolume info button in HTML:', html.includes('data-setting-info="crVolume"'));
console.log('5. Old studio link removed:', !html.includes('Take Me to Studio'));
console.log('6. New link text present:', html.includes('Precision Pitch Match'));
console.log('7. Old top bar strictly hidden in CSS:', css.includes('body.in-pitch-match .master-audio-dock'));
console.log('8. crVolume in SETTING_INFO_DICTIONARY:', js.includes('crVolume:'));
console.log('9. pitchMatchingDeck in SETTING_INFO_DICTIONARY:', js.includes('pitchMatchingDeck:'));
console.log('10. Volume transferred to CR slider:', js.includes('tinie_matched_tinnitus_vol'));
