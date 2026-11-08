const fs = require('fs');
const { settingsModalHTML, quickMixModalHTML } = require('./prepare_feedback_updates');
const { feedbackCSS } = require('./prepare_feedback_css');
const { feedbackAppJS } = require('./prepare_feedback_js');

// 1. Update index.html
let html = fs.readFileSync('index.html', 'utf8');

// Add Live Waves Toggle Bar & Quick Favs inside viewReliefNow
const hearthEndAnchor = '</div>\n\n    <!-- Atmosphere Selector: Sound Environments By Need -->';
const reliefNowAdditions = `</div>

    <!-- Live Sound Waves Option & Notch Indicator -->
    <div class="live-waves-toggle-bar">
        <button type="button" class="btn-toggle-main-visualizer" id="btnToggleMainVisualizer">
            <span class="waves-icon">📊</span> <span id="wavesToggleText">Show Live Sound Waves</span>
            <span class="notch-indicator-tag" id="mainNotchIndicatorTag" style="display:none;">🎯 Notch: Active</span>
        </button>
    </div>

    <!-- Quick Favorites & Custom Layering -->
    <div class="consumer-quick-favs-section">
        <div class="consumer-section-header" style="margin-top: 10px; margin-bottom: 8px;">
            <span class="section-title">Saved Mixes &amp; Favorites</span>
        </div>
        <div class="quick-favs-row" id="consumerQuickFavsRow">
            <button type="button" class="btn-create-mix-trigger" id="btnOpenQuickMix">
                <span>+ Create Mix</span>
            </button>
        </div>
    </div>

    <!-- Atmosphere Selector: Sound Environments By Need -->`;

if (!html.includes('id="btnToggleMainVisualizer"')) {
    html = html.replace(hearthEndAnchor, reliefNowAdditions);
    console.log('Added live waves toggle and quick favs to viewReliefNow');
}

// Add settingsModalHTML and quickMixModalHTML before <!-- Scripts -->
const scriptsAnchor = '<!-- Scripts -->';
if (!html.includes('id="consumerSettingsModal"')) {
    html = html.replace(scriptsAnchor, settingsModalHTML + '\n\n' + quickMixModalHTML + '\n\n' + scriptsAnchor);
    console.log('Added consumerSettingsModal and quickMixModal');
}

fs.writeFileSync('index.html', html, 'utf8');

// 2. Update style.css
let css = fs.readFileSync('style.css', 'utf8');
if (!css.includes('USER FEEDBACK REFINEMENTS')) {
    css += '\n' + feedbackCSS;
    fs.writeFileSync('style.css', css, 'utf8');
    console.log('style.css updated with feedback CSS');
}

// 3. Update js/app.js
let app = fs.readFileSync('js/app.js', 'utf8');

// In initConsumerWellnessSystem, hook into new initializers
const consumerInitAnchor = 'calculateTuningFrequency();';
const consumerInitHooks = `calculateTuningFrequency();
    try { initMainVisualizerToggle(); } catch(e) { console.error("initMainVisualizerToggle:", e); }
    try { initConsumerSettings(); } catch(e) { console.error("initConsumerSettings:", e); }
    try { initQuickMixSystem(); } catch(e) { console.error("initQuickMixSystem:", e); }`;

if (!app.includes('initMainVisualizerToggle();')) {
    app = app.replace(consumerInitAnchor, consumerInitHooks);
    console.log('Hooked new feedback inits into initConsumerWellnessSystem');
}

// In toggleHearthPlayback, replace playAtmosphere with playAtmosphereWithNotch
app = app.replace('playAtmosphere(consumerState.activeAtmosphere);', 'playAtmosphereWithNotch(consumerState.activeAtmosphere);');
app = app.replace('playAtmosphere(atmo);', 'playAtmosphereWithNotch(atmo);');
app = app.replace('btnSleepHearth.addEventListener(\'click\', toggleSleepPlayback);', 'btnSleepHearth.addEventListener(\'click\', toggleSleepPlaybackWithNotch);');

// Append feedbackAppJS to app.js
if (!app.includes('USER FEEDBACK CONTROLLER')) {
    app += '\n' + feedbackAppJS;
    console.log('Appended feedbackAppJS to app.js');
}

fs.writeFileSync('js/app.js', app, 'utf8');
console.log('Updates successfully applied to index.html, style.css, and js/app.js!');
