const fs = require('fs');

let app = fs.readFileSync('js/app.js', 'utf8');

const exportSnippet = `
if (typeof window !== 'undefined') {
    window.playAtmosphereWithNotch = playAtmosphereWithNotch;
    window.toggleSleepPlaybackWithNotch = toggleSleepPlaybackWithNotch;
    window.saveCustomMixToFavorites = saveCustomMixToFavorites;
    window.playConsumerNoiseWithNotch = playConsumerNoiseWithNotch;
    window.initMainVisualizerToggle = initMainVisualizerToggle;
    window.initConsumerSettings = initConsumerSettings;
    window.initQuickMixSystem = initQuickMixSystem;
}
`;

if (!app.includes('window.playAtmosphereWithNotch = playAtmosphereWithNotch;')) {
    app += '\n' + exportSnippet;
    fs.writeFileSync('js/app.js', app, 'utf8');
    console.log('Appended exports to js/app.js');
}
