const fs = require('fs');
const { updatedSettingsBody, nowPlayingIslandHTML } = require('./prepare_settings_and_nowplaying');
const { nowPlayingCSS } = require('./prepare_nowplaying_css');
const { nowPlayingAppJS } = require('./prepare_nowplaying_app');

// 1. Update index.html
let html = fs.readFileSync('index.html', 'utf8');

// Replace consumer-settings-body inside consumerSettingsModal
const bodyStart = html.indexOf('<div class="consumer-settings-body">');
if (bodyStart !== -1) {
    const bodyEnd = html.indexOf('</div>\n    </div>\n</div>\n\n<!-- Quick Mix', bodyStart);
    if (bodyEnd !== -1) {
        html = html.substring(0, bodyStart) + updatedSettingsBody.trim() + '\n    ' + html.substring(bodyEnd);
        console.log('Updated consumer-settings-body in index.html');
    }
}

// Add nowPlayingIslandHTML right before <!-- Scripts -->
if (!html.includes('id="consumerNowPlayingBar"')) {
    html = html.replace('<!-- Scripts -->', nowPlayingIslandHTML + '\n\n<!-- Scripts -->');
    console.log('Added consumerNowPlayingBar in index.html');
}

fs.writeFileSync('index.html', html, 'utf8');

// 2. Update style.css
let css = fs.readFileSync('style.css', 'utf8');
if (!css.includes('NOW PLAYING FLOATING ISLAND')) {
    css += '\n' + nowPlayingCSS;
    fs.writeFileSync('style.css', css, 'utf8');
    console.log('style.css updated with nowPlayingCSS');
}

// 3. Update js/app.js
let app = fs.readFileSync('js/app.js', 'utf8');

// Hook initNowPlayingIslandController into initConsumerWellnessSystem
const hookTarget = 'try { initQuickMixSystem(); } catch(e) { console.error("initQuickMixSystem:", e); }';
const hookAddition = `try { initQuickMixSystem(); } catch(e) { console.error("initQuickMixSystem:", e); }
    try { initNowPlayingIslandController(); } catch(e) { console.error("initNowPlayingIslandController:", e); }`;

if (!app.includes('initNowPlayingIslandController();')) {
    app = app.replace(hookTarget, hookAddition);
    console.log('Hooked initNowPlayingIslandController into initConsumerWellnessSystem');
}

// Append nowPlayingAppJS
if (!app.includes('NOW PLAYING FLOATING ISLAND & SETTINGS ENHANCEMENTS CONTROLLER')) {
    app += '\n' + nowPlayingAppJS;
    console.log('Appended nowPlayingAppJS to js/app.js');
}

fs.writeFileSync('js/app.js', app, 'utf8');
console.log('Successfully updated index.html, style.css, and js/app.js!');
