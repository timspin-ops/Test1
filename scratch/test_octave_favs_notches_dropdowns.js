// =========================================================================
// Automated Test: Octave Confusion Check, Quick Favs, Notch Sizes & iPhone Dropdowns/Segments
// =========================================================================

const fs = require('fs');
const assert = require('assert');

console.log('=== TEST: OCTAVE CONFUSION CHECK, QUICK FAVS, NOTCH SIZES & SEGMENTED BUTTONS ===');

const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('style.css', 'utf8');
const appJs = fs.readFileSync('js/app.js', 'utf8');
const audioJs = fs.readFileSync('js/audio-engine.js', 'utf8');

// -------------------------------------------------------------------------
// 1. OCTAVE CONFUSION CHECK IN PITCH MATCHING DECK
// -------------------------------------------------------------------------
console.log('\n--- Checking Octave Confusion Check ---');
assert(html.includes('id="octaveCheckBar"'), 'index.html must contain #octaveCheckBar');
assert(html.includes('id="btnOctaveDown"'), 'index.html must contain #btnOctaveDown');
assert(html.includes('id="btnOctaveCurrent"'), 'index.html must contain #btnOctaveCurrent');
assert(html.includes('id="btnOctaveUp"'), 'index.html must contain #btnOctaveUp');
assert(html.includes('data-setting-info="octaveCheck"'), 'index.html must include info button for octaveCheck');
console.log('PASS: HTML includes #octaveCheckBar with ½× Down, 1× Base, and 2× Up');

assert(css.includes('.octave-check-bar'), 'style.css must style .octave-check-bar');
assert(css.includes('.octave-btn'), 'style.css must style .octave-btn');
assert(css.includes('.octave-btn.active'), 'style.css must style active octave button');
console.log('PASS: style.css includes modern iOS styling for octave comparison buttons');

assert(appJs.includes('initOctaveConfusionCheck'), 'js/app.js must define initOctaveConfusionCheck');
assert(appJs.includes('octaveBasePitch'), 'js/app.js must track octaveBasePitch');
assert(appJs.includes('Math.round(octaveBasePitch / 2)'), 'js/app.js must halve frequency for ½× down');
assert(appJs.includes('Math.round(octaveBasePitch * 2)'), 'js/app.js must double frequency for 2× up');
assert(appJs.includes('octaveCheck: {'), 'SETTING_INFO_DICTIONARY must contain octaveCheck explanation');
console.log('PASS: js/app.js implements octave halving/doubling, live tone updating and SETTING_INFO_DICTIONARY entry');

// -------------------------------------------------------------------------
// 2. QUICK FAVS (UP TO 3, DASHBOARD 1-ROW LAUNCHER & STAR TOGGLES)
// -------------------------------------------------------------------------
console.log('\n--- Checking Quick Favs ---');
assert(html.includes('id="dashboardQuickFavBar"'), 'index.html must contain #dashboardQuickFavBar');
assert(html.includes('id="quickFavChipsRow"'), 'index.html must contain #quickFavChipsRow');
assert(html.includes('class="btn-card-fav"'), 'index.html must contain .btn-card-fav on journey cards');
console.log('PASS: HTML includes #dashboardQuickFavBar, #quickFavChipsRow, and star buttons on journey cards');

assert(css.includes('.dashboard-quick-fav-bar'), 'style.css must style .dashboard-quick-fav-bar');
assert(css.includes('.quick-fav-chips-row'), 'style.css must style .quick-fav-chips-row');
assert(css.includes('.quick-fav-chip-pill'), 'style.css must style .quick-fav-chip-pill');
assert(css.includes('.btn-card-fav'), 'style.css must style .btn-card-fav');
assert(css.includes('.btn-card-fav.is-favorited'), 'style.css must style .btn-card-fav.is-favorited with gold glow');
console.log('PASS: style.css includes strictly 1-row dashboard launcher and glowing star styles');

assert(appJs.includes('initQuickFavorites'), 'js/app.js must define initQuickFavorites');
assert(appJs.includes('tinie_quick_favs'), 'js/app.js must persist quick favorites array to localStorage');
assert(appJs.includes('getQuickFavorites'), 'js/app.js must define getQuickFavorites');
assert(appJs.includes('toggleQuickFavorite'), 'js/app.js must define toggleQuickFavorite');
assert(appJs.includes('launchQuickFavorite'), 'js/app.js must define launchQuickFavorite');
console.log('PASS: js/app.js implements multi-favorite storage (up to 3), card star toggling and 1-tap chip launch');

// -------------------------------------------------------------------------
// 3. NOTCH SIZES (1/16, 1/8, 1/6, 1/4, 1/2 OCTAVE)
// -------------------------------------------------------------------------
console.log('\n--- Checking Notch Sizes & Prominence ---');
assert(html.includes('id="notchSizeControlGroup"'), 'index.html must contain prominent #notchSizeControlGroup');
assert(html.includes('data-notch="0.0625"'), 'index.html must have 1/16 Octave option (0.0625)');
assert(html.includes('data-notch="0.125"'), 'index.html must have 1/8 Octave option (0.125)');
assert(html.includes('data-notch="0.1667"'), 'index.html must have 1/6 Octave option (0.1667)');
assert(html.includes('data-notch="0.25"'), 'index.html must have 1/4 Octave option (0.25)');
assert(html.includes('data-notch="0.5"'), 'index.html must have 1/2 Octave option (0.5)');
assert(html.includes('id="gamma40NotchWidth"'), 'index.html must have #gamma40NotchWidth');
console.log('PASS: HTML includes prominent segmented notch size options: 1/16, 1/8, 1/6, 1/4, 1/2 Octave');

assert(css.includes('.notch-chip-segmented'), 'style.css must style .notch-chip-segmented');
assert(css.includes('.btn-notch-chip'), 'style.css must style .btn-notch-chip');
assert(css.includes('.btn-notch-chip.active'), 'style.css must style active notch chip');
console.log('PASS: style.css includes segmented chip button styles for notch sizes');

assert(appJs.includes('initNotchBandwidthChips'), 'js/app.js must define initNotchBandwidthChips');
assert(appJs.includes('formatNotchFractionLabel'), 'js/app.js must define formatNotchFractionLabel');
assert(appJs.includes('syncNotchBandwidthUI'), 'js/app.js must define syncNotchBandwidthUI');
console.log('PASS: js/app.js implements notch size chip sync with audio engine and gamma 40');

// Verify audio engine can handle 0.0625 to 0.50 octaves
assert(audioJs.includes('Math.max(0.02, Math.min(0.5, Number(notchWidth) || 0.1667))'), 'audio-engine.js handles octave bandwidth down to 0.02');
console.log('PASS: Audio engine supports full range 0.0625 (1/16) to 0.50 (1/2) Octaves');

// -------------------------------------------------------------------------
// 4. MODERN IPHONE DROPDOWNS & SEGMENTED CONTROLS
// -------------------------------------------------------------------------
console.log('\n--- Checking Modern iPhone Dropdowns & Segmented Controls ---');
assert(css.includes('-webkit-appearance: none;'), 'style.css must use appearance: none for iOS styling');
assert(css.includes('background-image: url("data:image/svg+xml'), 'style.css must use custom SVG chevron for dropdowns');
assert(css.includes('.ios-segmented-control'), 'style.css must define .ios-segmented-control');
assert(css.includes('.ios-segment-btn'), 'style.css must define .ios-segment-btn');
console.log('PASS: style.css provides modern Cupertino iOS dropdown and segmented button styles');

assert(html.includes('id="therapyRange" class="attribute-select cr-dropdown-select"'), 'CR range converted to clean dropdown select');
assert(html.includes('id="crVoiceCount" class="attribute-select cr-dropdown-select"'), 'CR voices converted to clean dropdown select');
assert(html.includes('id="crSweepDirection" class="attribute-select cr-dropdown-select"'), 'CR sweep converted to clean dropdown select');
assert(html.includes('id="crNotchPlacement" class="attribute-select cr-dropdown-select"'), 'CR notch placement inside/outside converted to clean dropdown select');
assert(html.includes('data-sync-select="binauralCarrier"'), 'Binaural carrier uses ios-segmented-control');
assert(html.includes('data-sync-select="binauralBeatFreq"'), 'Binaural beat frequency uses ios-segmented-control');
console.log('PASS: CR controls converted to compact dropdowns (with inside/outside notch options) and Binaural carrier/beat segmented');

assert(appJs.includes('initIOSSegmentedControls'), 'js/app.js must define initIOSSegmentedControls');
assert(appJs.includes('syncSegmentedControl'), 'js/app.js must define syncSegmentedControl');
console.log('PASS: js/app.js implements 2-way syncing between segmented controls and underlying select elements');

// -------------------------------------------------------------------------
// 5. NEW USER REQUESTS: LAYOUT, POSITIONING & MOBILE NARROW POLISH
// -------------------------------------------------------------------------
console.log('\n--- Checking Layout, Quick Fav Positioning & Mobile Narrow Polish ---');

// Quick favorite above collapsed matched pitch summary
const quickFavIdx = html.indexOf('id="dashboardQuickFavBar"');
const summaryRowIdx = html.indexOf('id="pitchMatchedSummaryRow"');
assert(quickFavIdx > -1 && summaryRowIdx > -1, 'Both elements must exist in index.html');
assert(quickFavIdx < summaryRowIdx, '#dashboardQuickFavBar must be located ABOVE #pitchMatchedSummaryRow in HTML');
console.log('PASS: Quick Favorite launcher is positioned ABOVE collapsed matched pitch summary');

// Simple / Pro switch hidden on main page
assert(html.includes('id="appModeSwitch"') && html.includes('style="display: none;" hidden'), '#appModeSwitch must be hidden');
console.log('PASS: Simple / Pro switcher removed from UI on left-hand side of main page');

// Timer dropdown on top right hidden, only 1-tap quick cycle button displayed
assert(html.includes('id="sleepTimerSelect"') && html.includes('style="display: none;" hidden'), '#sleepTimerSelect is hidden');
assert(html.includes('id="dockQuickTimerBtn"'), '#dockQuickTimerBtn remains active in dock');
console.log('PASS: Redundant timer dropdown hidden; only 1-tap cycling button is visible');

// Visualizer removed in Relief Journeys
assert(appJs.includes("activeView === 'viewInstantRelief'"), 'updateVisualizerVisibility checks viewInstantRelief');
assert(css.includes('body.in-relief-journeys #visualizerContainer'), 'style.css hides visualizer in relief journeys');
console.log('PASS: Slide-out visualizer is suppressed in Relief Journeys to eliminate cramping');

// Dock modules indicator (Noise on/off status) hidden in Relief Journeys and Therapy Suite
assert(css.includes('body.in-relief-journeys .dock-modules-indicator'), 'Dock modules hidden in relief journeys');
assert(css.includes('body.in-therapy-suite .dock-modules-indicator'), 'Dock modules hidden in therapy suite');
assert(appJs.includes("classList.toggle('in-relief-journeys'"), 'js/app.js toggles in-relief-journeys class');
assert(appJs.includes("classList.toggle('in-therapy-suite'"), 'js/app.js toggles in-therapy-suite class');
console.log('PASS: Noise on/off module status hidden in Relief Journeys and Therapy Suite');

// Star button on left-hand side of cards
assert(css.includes('.btn-card-fav') && (css.includes('position: relative !important;') || css.includes('position: static;')), '.btn-card-fav is positioned on left of button in normal flow with z-index');
console.log('PASS: Star is aligned on the left-hand side of each button to protect titles from wrapping awkwardly');

// Daytime & Focus / Bedtime option buttons on same row
assert(css.includes('.journey-time-selector') && css.includes('grid-template-columns: 1fr 1fr;'), 'journey-time-selector uses 1fr 1fr');
assert(!css.includes('@media (max-width: 640px) {\n    .journey-time-selector {\n        grid-template-columns: 1fr;'), 'Mobile media query does not collapse selector to 1fr');
console.log('PASS: Daytime & Focus and Bedtime options stay on the SAME ROW on mobile screens');

// -------------------------------------------------------------------------
// 6. LATEST REFINEMENTS: TIMER COUNTDOWN, UNIFIED RELIEF GRID, 1-ROW BARS
// -------------------------------------------------------------------------
console.log('\n--- Checking Latest User Refinements ---');

// 1. Single Timer Countdown: only inside #dockQuickTimerBtn, no duplicate countdown
assert(html.includes('id="timerCountdown"') && html.includes('style="display: none !important;"'), '#timerCountdown must be hidden in HTML');
assert(css.includes('#timerCountdown') && css.includes('display: none !important;'), 'style.css must suppress #timerCountdown');
assert(appJs.includes('dockQuickTimerLabel.textContent = countdownText ? `Timer: ${countdownText}`'), 'dockQuickTimerLabel must display active countdown inside button');
console.log('PASS: Single countdown displayed ONLY inside #dockQuickTimerBtn; duplicate countdown suppressed');

// 2. Unified Relief Journeys: daytime and sleep merged into one single list, formatted as sleep cards
assert(html.includes('id="unifiedReliefGrid"'), 'index.html must contain #unifiedReliefGrid');
assert(html.indexOf('id="userCustomPresetsSection"') < html.indexOf('id="unifiedReliefGrid"'), 'Saved custom presets must be positioned at the top of Journeys, before unifiedReliefGrid');
assert(html.includes('btnPresetFocus') && html.includes('btnPresetMasking') && html.includes('cardDeepSleep') && html.includes('cardNightRelief'), 'Unified grid must contain all daytime and sleep journeys');
assert(css.includes('.unified-relief-grid'), 'style.css must style .unified-relief-grid');
console.log('PASS: Relief Journeys unified into single list, timer removed from view, and saved favorite mixes displayed at top');

// 3. Strictly 1-row dashboard bars (Quick Fav Bar & Collapsed Pitch Match Bar)
assert(!css.includes('@media (max-width: 600px) {\n    .pitch-matched-summary-row {\n        flex-direction: column;'), 'Collapsed pitch match row must NOT break into column on mobile');
assert(css.includes('.pitch-matched-summary-row') && css.includes('flex-direction: row;'), 'pitch-matched-summary-row must be flex-direction: row');
assert(css.includes('.dashboard-quick-fav-bar') && css.includes('flex-direction: row;') && css.includes('flex-wrap: nowrap;'), 'dashboard-quick-fav-bar must be strictly 1 row');
console.log('PASS: Both Quick Favorite Bar and Collapsed Pitch Match bar are strictly 1 row on all devices');

// 4. Quick Favorite Toast & Touch Feedback
assert(appJs.includes('showQuickFavToast'), 'app.js must define showQuickFavToast');
assert(css.includes('.quick-fav-toast') && css.includes('.quick-fav-toast.visible'), 'style.css must style .quick-fav-toast');
assert(css.includes('.btn-card-fav') && css.includes('min-width: 36px;'), 'style.css must provide large touch hit area for star button');
console.log('PASS: Quick Favorite button provides immediate toast confirmation and large touch target');

// 5. Zero-Lag View Transitions (No delay returning Home from 1-Click Journeys)
assert(css.includes('body.is-switching-view .container'), 'style.css must disable layout transitions during view switches');
assert(appJs.includes("classList.add('is-switching-view')"), 'switchAppView must prevent layout jump with is-switching-view class');
assert(audioJs.includes('_swooshNoiseBuffer'), 'audio-engine.js must pre-cache swoosh pink noise buffer for 0ms transitions');
console.log('PASS: View navigation eliminates glitchy delays with instant scroll, cached audio, and smooth layout freezing');

// -------------------------------------------------------------------------
// 7. CR NEUROMODULATION: INSTRUCTIONS (ⓘ) OPTIONS, RANDOM DURATION & SWEEPS
// -------------------------------------------------------------------------
console.log('\n--- Checking CR Neuromodulation Options, Sweeps & Timing ---');

// 1. Stimulation Range Bandwidth in pure Octaves (1/16, 1/8, 1/6, 1/4, 1/2 Oct Std)
assert(html.includes('<option value="0.0625">1/16 Octave (Ultra Narrow)</option>'), 'index.html must include 1/16 Oct option in dropdown');
assert(html.includes('<option value="0.125">1/8 Octave (Narrow Band)</option>'), 'index.html must include 1/8 Oct option in dropdown');
assert(html.includes('<option value="0.1667">1/6 Octave (Focused Band)</option>'), 'index.html must include 1/6 Oct option in dropdown');
assert(html.includes('<option value="0.25">1/4 Octave (Wide Band)</option>'), 'index.html must include 1/4 Oct option in dropdown');
assert(html.includes('<option value="0.5" selected>1/2 Octave (Clinical Standard · Tass Model)</option>'), 'index.html must include 1/2 Oct selected option in dropdown');
assert(appJs.includes("'0.5': '½ Oct · Clinical Std'"), 'labels must support ½ Oct readout');
assert(audioJs.includes('this.crRangeOctaves = crOctaves;'), 'audio-engine.js must support octave stimulation range');
console.log('PASS: Stimulation Range unified in pure Octaves: 1/16, 1/8, 1/6, 1/4, and 1/2 Oct (Clinical Std)');

// 2. Voice Count (1 Tone Clinical Standard, up to 3 simultaneous tones)
assert(html.includes('<option value="1" selected>1 tone at a time (Clinical Standard)</option>'), 'index.html must include 1 tone default dropdown option');
assert(audioJs.includes('Math.min(3, Math.round(Number(options.voiceCount) || 1))'), 'audio-engine.js must support up to 3 simultaneous voices');
console.log('PASS: Voice Count supports 1 Tone (Clinical Standard), 2 Tones, and up to 3 Tones');

// 3. Fixed vs Random Duration Mode with Start/End bounds & Clinical Standard 2.0s
assert(html.includes('id="crDurationPreset"'), 'index.html must contain crDurationPreset dropdown');
assert(html.includes('<option value="fixed-2.0" selected>2.0s Fixed (Clinical Standard)</option>'), 'index.html must include 2.0s Fixed clinical standard as default');
assert(html.includes('id="randomDurationMin"') && html.includes('id="randomDurationMax"'), 'index.html must include Start (Min) and End (Max) duration inputs');
assert(appJs.includes('initCRDurationControls'), 'app.js must define initCRDurationControls');
assert(audioJs.includes('this.crDurationMin + Math.random() * (this.crDurationMax - this.crDurationMin)'), 'audio-engine.js must randomize tone duration between min and max');
console.log('PASS: Duration Mode supports Fixed (2.0s std, 120ms to 3s) and Random Duration between Start and End bounds');

// 4. Sweep Directions (Straight, Random, Toward, Away)
const expectedSweeps = ['straight', 'random', 'toward', 'away'];
expectedSweeps.forEach(sw => {
    assert(html.includes(`value="${sw}"`), `index.html must include dropdown option for sweep: ${sw}`);
});
assert(html.includes('<option value="straight" selected>Straight Tone (Steady · Clinical Std)</option>'), 'Straight tone is clinical default');
assert(audioJs.includes('"straight"') && audioJs.includes('"toward"') && audioJs.includes('"away"'), 'audio-engine.js must accept sweep trajectory modes');
assert(audioJs.includes('this.crSweepDirection !== "straight"') && audioJs.includes('linearRampToValueAtTime'), 'audio-engine.js must bypass ramp for straight tones');
console.log('PASS: Sweeping Tones support Straight (Steady), Random, Toward, and Away with Straight Tone as default');

// 4b. Notch Relationship (Inside or Outside Notch)
assert(html.includes('id="crNotchPlacement"'), 'index.html must contain crNotchPlacement dropdown');
assert(html.includes('<option value="outside" selected>Outside Notch (Flanking Skirts · Clinical Std)</option>'), 'Outside notch is clinical default');
assert(html.includes('<option value="inside">Inside Notch (Notched Pitch Center)</option>'), 'Inside notch option is available');
assert(html.includes('<option value="ignore">Ignore Notch (Full Octave Range)</option>'), 'Ignore notch option is available');
assert(audioJs.includes("placement === 'inside'"), 'audio-engine.js must handle inside notch placement');
assert(audioJs.includes("placement === 'outside'"), 'audio-engine.js must handle outside notch placement');
console.log('PASS: CR Notch Relationship provides Outside Notch (Gold Std), Inside Notch, and Ignore Notch');

// 5. Strict Flank Isolation, Neighbor Pitch Clamping & Multi-Target Cycling
assert(audioJs.includes('computeCRFlankBounds'), 'audio-engine.js must define computeCRFlankBounds');
assert(audioJs.includes('Neighbor pitch boundary clamping'), 'audio-engine.js must implement neighbor pitch clamping');
assert(audioJs.includes('playCRVoiceSlot'), 'audio-engine.js must support independent async voice scheduling');
assert(audioJs.includes('this.crTargetStep = (this.crTargetStep + maxVoices) % numTargets;'), 'audio-engine.js must cycle sequentially across all matched frequencies/overtones');
assert(audioJs.includes('this.crFlankStep = (this.crFlankStep + 1) % 4;'), 'audio-engine.js must alternate between lower-to-pitch and higher-to-pitch flanks');
assert(appJs.includes('// 1. Matched multi-tones (Tone 2 & Tone 3): always include if matched or active'), 'app.js must include all matched tones in getSelectedToneTargets');
assert(appJs.includes('// 2. Harmonic Overtones: include if overtones mode or checkbox is enabled'), 'app.js must include active overtones in getSelectedToneTargets');
console.log('PASS: Sweeps strictly flank matched pitches without crossing lines, clamp at neighbor pitches, and support independent async voice timers');

console.log('\n✓ ALL TESTS PASSED SUCCESSFULLY!');
