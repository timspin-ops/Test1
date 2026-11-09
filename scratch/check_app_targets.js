const fs = require('fs');
const content = fs.readFileSync('js/app.js', 'utf8');

const checks = [
    'if (viewId === \'viewTherapySuite\') {',
    'if (audio.isBinauralRunning) {',
    'binOn: !!(document.getElementById(\'mixToggleBinaural\')?.checked ?? currentSuite?.masterBinaural ?? false),',
    'var binCarrier = (settings.binauralCarrier && settings.binauralCarrier !== \'sine\') ? settings.binauralCarrier : \'pink\';'
];

checks.forEach(c => {
    console.log(c, '-> Found?', content.includes(c));
});
