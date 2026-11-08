const fs = require('fs');

console.log('=== TEST: USER EXPERIENCE REFINEMENTS & CR ADVANCED SUITE ===\n');

const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('style.css', 'utf8');
const appJs = fs.readFileSync('js/app.js', 'utf8');

function assert(cond, msg) {
    if (!cond) {
        console.error('FAIL:', msg);
        process.exit(1);
    }
    console.log('PASS:', msg);
}

// 1. Check removal of duplicate headers & jargon
assert(!html.includes('Relief Sounds Brighter'), 'Removed duplicate title "Relief Sounds Brighter"');
assert(!html.includes('Personalized Acoustic Habituation, Lateral Inhibition &amp; Neuromodulation'), 'Removed jargon "Lateral Inhibition & Neuromodulation" header');
assert(!html.includes('id="dashboardQuickFavBar"'), 'Removed duplicate dashboardQuickFavBar from dashboard');

// 2. Check How It Works moved to Settings
assert(html.includes('id="btnSettingsOpenAbout"'), 'How It Works / Science Guide button exists in Settings');
assert(html.includes('id="btnSettingsOpenWizard"'), 'Guided Setup Wizard button exists in Settings');
assert(!html.includes('class="top-control-strip"'), 'Removed top-control-strip from dashboard');

// 3. Check Gamma 40 removed from main dashboard grid & integrated into mix/favs
assert(!html.includes('id="gateGamma40"'), 'Removed standalone Gamma 40 showcase card from dashboard');
assert(html.includes('id="mixToggleGamma"'), 'Gamma 40 Focus Waves toggle exists in Quick Mix Modal');
assert(appJs.includes('⚡ 40 Hz Clarity'), 'Gamma 40 Clarity exists in curated sound mixes');

// 4. Check CR Therapy simulation range & advanced drawer
assert(html.includes('id="crAdvancedDrawer"'), 'crAdvancedDrawer exists');
const crDrawerIdx = html.indexOf('id="crAdvancedDrawer"');
const rangeIdx = html.indexOf('id="therapyRange"');
assert(rangeIdx > crDrawerIdx, 'therapyRange is located inside crAdvancedDrawer');
assert(html.includes('value="0.1667" selected'), 'therapyRange defaults to 0.1667 (1/6 Octave clinical standard)');
assert(html.includes('id="therapyRangeReadout"'), 'therapyRangeReadout exists');
assert(html.includes('&plusmn;1/6 Oct &bull; Clinical Std'), 'therapyRangeReadout defaults to ±1/6 Oct · Clinical Std (not blank)');
assert(html.includes('value="fixed-2.0" selected'), 'crDurationPreset defaults to fixed-2.0s (Clinical Standard)');

// 5. Check Saved Mixes list in quickMixModal
assert(html.includes('id="quickMixSavedList"'), 'Saved mixes list container exists in quickMixModal');
assert(html.includes('id="quickMixSavedCount"'), 'Saved mixes counter exists in quickMixModal');

// 6. Check consumer mode isolation & viewDashboard initial state
assert(!html.includes('class="app-view active" id="viewDashboard"'), 'viewDashboard is NOT active on initial HTML load');
assert(html.includes('class="app-view active" id="viewReliefNow"'), 'Only viewReliefNow is active on initial HTML load');
assert(css.includes('body.consumer-mode #viewDashboard'), 'style.css hides viewDashboard in consumer mode');

// 7. Test formatCRRange logic in js/app.js
const storage = {};
global.localStorage = {
    getItem: (k) => storage[k] || null,
    setItem: (k, v) => { storage[k] = String(v); },
    removeItem: (k) => { delete storage[k]; }
};
global.window = global;
global.window.addEventListener = () => {};
global.document = {
    getElementById: () => null,
    querySelectorAll: () => [],
    querySelector: () => null,
    documentElement: { style: { setProperty: () => {} } },
    addEventListener: () => {}
};
eval(appJs);

assert(typeof global.formatCRRange === 'function', 'formatCRRange is defined');
assert(global.formatCRRange(0.1667).includes('1/6 Oct'), 'formatCRRange(0.1667) formats cleanly');
assert(global.formatCRRange(0.25).includes('1/4 Oct'), 'formatCRRange(0.25) formats cleanly');
assert(global.formatCRRange(0.125).includes('1/8 Oct'), 'formatCRRange(0.125) formats cleanly');

console.log('\n✓ ALL USER REFINEMENT TESTS PASSED 100%!');
