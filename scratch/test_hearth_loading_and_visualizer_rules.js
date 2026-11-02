const fs = require('fs');

console.log('=== TEST: HEARTH BIG BUTTON LOADING & VISUALIZER RULES ===\n');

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

// 1. Static HTML Checks
assert(!html.includes('id="btnToggleMainVisualizer"'), 'Live sound waves toggle button removed from main screen');
assert(html.includes('id="toggleMainVisualizerSetting"'), 'Visualizer toggle exists in Settings modal');
assert(html.includes('Sound Wave Visualizer'), 'Simple friendly terminology used in Settings');

// 2. CSS Checks
assert(css.includes('body[data-atmo="mix"] .hearth-circle-btn'), 'Hearth circle button has mix atmospheric color');
assert(css.includes('.quick-fav-pill-btn.active'), 'Quick favorite pill active state styled');

// 3. Mock DOM & Logic Execution
const storage = {};
global.localStorage = {
    getItem: (k) => storage[k] || null,
    setItem: (k, v) => { storage[k] = String(v); },
    removeItem: (k) => { delete storage[k]; }
};

const domElements = {};
function createMockElement(id, tag = 'div') {
    const classes = new Set();
    const attrs = {};
    let children = [];
    return {
        id,
        tagName: tag.toUpperCase(),
        style: {
            display: '',
            setProperty: function(prop, val) { this[prop] = val; },
            getPropertyValue: function(prop) { return this[prop] || ''; }
        },
        classList: {
            add: (c) => classes.add(c),
            remove: (c) => classes.delete(c),
            toggle: (c, v) => { if (v !== undefined) { v ? classes.add(c) : classes.delete(c); } else { classes.has(c) ? classes.delete(c) : classes.add(c); } },
            contains: (c) => classes.has(c)
        },
        setAttribute: (k, v) => { attrs[k] = String(v); },
        getAttribute: (k) => attrs[k] || null,
        removeAttribute: (k) => { delete attrs[k]; },
        hasAttribute: (k) => attrs[k] !== undefined,
        textContent: '',
        get innerHTML() { return ''; },
        set innerHTML(val) { if (val === '') children.length = 0; },
        value: '',
        dataset: {},
        options: [{ text: 'Noise' }],
        selectedIndex: 0,
        checked: false,
        hidden: true,
        open: false,
        get children() { return children; },
        appendChild: (child) => { children.push(child); return child; },
        getContext: () => ({
            clearRect: () => {}, beginPath: () => {}, moveTo: () => {}, lineTo: () => {},
            stroke: () => {}, fill: () => {}, arc: () => {}, fillRect: () => {},
            fillText: () => {}, measureText: () => ({ width: 10 }),
            createLinearGradient: () => ({ addColorStop: () => {} }),
            closePath: () => {}, save: () => {}, restore: () => {},
            getImageData: () => ({ data: [] }), putImageData: () => {},
            createImageData: () => ({ data: new Uint8ClampedArray(4) }),
            drawImage: () => {},
            setLineDash: () => {}, strokeStyle: '', fillStyle: '', lineWidth: 1
        }),
        querySelector: (sel) => {
            if (sel.includes('btn-saved-mix-play') || sel.includes('btn-manage-play')) return createMockElement('playBtn', 'button');
            if (sel.includes('btn-saved-mix-delete') || sel.includes('btn-manage-delete')) return createMockElement('delBtn', 'button');
            if (sel.includes('btn-manage-fav-toggle') || sel.includes('btn-manage-unstar')) return createMockElement('starBtn', 'button');
            return createMockElement('el_' + Math.random(), 'button');
        },
        querySelectorAll: () => [],
        addEventListener: () => {}
    };
}

let activeViewId = 'viewReliefNow';
let views = {};
['viewReliefNow', 'viewSleepBetter', 'viewFindMySound', 'viewMyProgress', 'viewTherapySuite', 'viewNoise', 'viewCR', 'viewCustomBinaural', 'viewPitchMatch'].forEach(v => {
    views[v] = createMockElement(v);
});

const bodyAttrs = {};
const bodyClasses = new Set(['consumer-mode']);
global.document = {
    getElementById: (id) => {
        if (!domElements[id]) domElements[id] = createMockElement(id);
        return domElements[id];
    },
    querySelectorAll: (sel) => {
        if (sel === '.app-view') return Object.values(views);
        return [];
    },
    querySelector: (sel) => {
        if (sel === '.app-view.active') return views[activeViewId];
        return null;
    },
    createElement: (tag) => createMockElement('dyn_' + Math.random(), tag),
    documentElement: { style: { setProperty: () => {} } },
    addEventListener: () => {},
    body: {
        classList: {
            add: (c) => bodyClasses.add(c),
            remove: (c) => bodyClasses.delete(c),
            toggle: (c, v) => { if (v !== undefined) { v ? bodyClasses.add(c) : bodyClasses.delete(c); } else { bodyClasses.has(c) ? bodyClasses.delete(c) : bodyClasses.add(c); } },
            contains: (c) => bodyClasses.has(c)
        },
        setAttribute: (k, v) => { bodyAttrs[k] = String(v); },
        getAttribute: (k) => bodyAttrs[k] || null
    }
};

global.window = global;
global.window.addEventListener = () => {};
global.window.scrollTo = () => {};
global.requestAnimationFrame = () => {};
global.cancelAnimationFrame = () => {};

let noiseStarted = false;
let crStarted = false;
global.audio = {
    init: () => {},
    isStarted: true,
    ensureRunning: () => {},
    startPitchTone: () => {},
    stopPitchTone: () => {},
    startNoise: () => { noiseStarted = true; },
    stopNoise: () => { noiseStarted = false; },
    startCRTherapy: () => { crStarted = true; },
    startBinaural: () => {},
    stopBinaural: () => {},
    updateHarmonicParams: () => {},
    stopAll: () => { noiseStarted = false; crStarted = false; },
    updateNotchFrequencies: () => {}
};

eval(appJs);

const hearthBtn = document.getElementById('btnHearthRelief');
const hearthLabel = document.getElementById('hearthLabel');
const hearthSublabel = document.getElementById('hearthSublabel');
const hearthEmoji = document.getElementById('hearthEmoji');

// Test 4: Loading a custom mix into the big Hearth button
const sampleMix = {
    id: 'mix_ocean_cr',
    name: 'Ocean Calming Wave',
    noiseType: 'ocean',
    noiseOn: true,
    crOn: true,
    binOn: false,
    gammaOn: false
};

global.loadAndPlayMixInHearth(sampleMix);

assert(global.consumerState.isPlayingHearth === true, 'consumerState.isPlayingHearth is true after loading mix');
assert(global.consumerState.currentTrack.name === 'Ocean Calming Wave', 'consumerState.currentTrack is Ocean Calming Wave');
assert(hearthBtn.classList.contains('playing'), 'Hearth button has .playing class');
assert(hearthLabel.textContent === 'Playing Ocean Calming Wave', `Hearth label shows "Playing Ocean Calming Wave", got "${hearthLabel.textContent}"`);
assert(hearthSublabel.textContent.includes('ocean noise') && hearthSublabel.textContent.includes('CR'), 'Hearth sublabel reflects mix layers');
assert(hearthEmoji.textContent === '⏸', 'Hearth emoji shows pause indicator');
assert(bodyAttrs['data-atmo'] === 'surf' || bodyAttrs['data-atmo'] === 'mix', 'Body data-atmo set for gentle color shift');

// Test 5: Tapping the big Hearth button pauses the loaded mix
global.toggleHearthPlayback();

assert(global.consumerState.isPlayingHearth === false, 'consumerState.isPlayingHearth is false after pause');
assert(!hearthBtn.classList.contains('playing'), 'Hearth button does NOT have .playing class when paused');
assert(hearthLabel.textContent === 'Play Ocean Calming Wave', `Hearth label shows "Play Ocean Calming Wave", got "${hearthLabel.textContent}"`);
assert(hearthSublabel.textContent.includes('ocean noise'), 'Hearth sublabel preserves mix layers when paused');

// Test 6: Tapping the big Hearth button resumes the exact loaded mix (does NOT reset to atmosphere)
noiseStarted = false;
crStarted = false;
global.toggleHearthPlayback();

assert(global.consumerState.isPlayingHearth === true, 'consumerState.isPlayingHearth is true after resume');
assert(global.consumerState.currentTrack.name === 'Ocean Calming Wave', 'Current track is still Ocean Calming Wave');
assert(hearthBtn.classList.contains('playing'), 'Hearth button is playing again');
assert(hearthLabel.textContent === 'Playing Ocean Calming Wave', 'Hearth label resumed Playing Ocean Calming Wave');

// Test 7: Loading a Journey Preset (e.g. Total Multi-Modal Reset)
global.toneSlots[0].matched = true;
global.toneSlots[0].frequency = 6000;
global.loadAndPlayPresetInHearth('total-reset');

assert(global.consumerState.currentTrack.name === 'Total Multi-Modal Reset', 'Current track updated to Total Multi-Modal Reset');
assert(hearthLabel.textContent === 'Playing Total Multi-Modal Reset', 'Hearth label reflects Total Multi-Modal Reset');
assert(hearthSublabel.textContent.includes('Tailored Notch'), 'Hearth sublabel reflects Total Multi-Modal Reset layers');

// Test 8: Visualizer rules verification
const analyzer = document.getElementById('stickyAnalyzer');

// Consumer view (Relief Now) with Setting OFF
activeViewId = 'viewReliefNow';
storage['tinie_show_main_visualizer'] = 'false';
global.updateVisualizerVisibility();
assert(analyzer.style.display === 'none', 'Visualizer is hidden on Home Screen when Setting is OFF');

// Consumer view (Relief Now) with Setting ON
storage['tinie_show_main_visualizer'] = 'true';
global.updateVisualizerVisibility();
assert(analyzer.style.display === 'block', 'Visualizer is shown on Home Screen when user enables it in Settings');

// Moving to Audio Lab / 3 Modules: ALWAYS OPEN regardless of Settings
storage['tinie_show_main_visualizer'] = 'false'; // setting off

// Module 1: Sound Therapy Suite
activeViewId = 'viewTherapySuite';
global.updateVisualizerVisibility();
assert(analyzer.style.display === 'block', 'Visualizer is automatically open in Sound Therapy Suite (viewTherapySuite)');

// Module 2: Noise Module
activeViewId = 'viewNoise';
global.updateVisualizerVisibility();
assert(analyzer.style.display === 'block', 'Visualizer is automatically open in Noise Module (viewNoise)');

// Module 3: Acoustic CR Module
activeViewId = 'viewCR';
global.updateVisualizerVisibility();
assert(analyzer.style.display === 'block', 'Visualizer is automatically open in Acoustic CR Module (viewCR)');

// Module 4: Binaural Beats Module
activeViewId = 'viewCustomBinaural';
global.updateVisualizerVisibility();
assert(analyzer.style.display === 'block', 'Visualizer is automatically open in Binaural Beats Module (viewCustomBinaural)');

// Audio Lab: Acoustic Studio (viewPitchMatch)
activeViewId = 'viewPitchMatch';
global.updateVisualizerVisibility();
assert(analyzer.style.display === 'block', 'Visualizer is automatically open in Audio Lab / Acoustic Studio (viewPitchMatch)');

// Returning to Sanctuary (viewReliefNow) with Setting OFF -> Automatically hides!
activeViewId = 'viewReliefNow';
global.updateVisualizerVisibility();
assert(analyzer.style.display === 'none', 'Visualizer automatically hides when leaving Audio Lab back to Sanctuary');

console.log('\n✓ ALL HEARTH LOADING & VISUALIZER RULES TESTS PASSED 100%!');
