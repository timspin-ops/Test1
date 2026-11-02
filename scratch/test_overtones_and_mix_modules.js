const fs = require('fs');

console.log('=== TEST: OVERTONES CONDITIONAL VISIBILITY & CREATE MIX MODULE ACCESS ===\n');

const html = fs.readFileSync('index.html', 'utf8');
const appJs = fs.readFileSync('js/app.js', 'utf8');

function assert(cond, msg) {
    if (!cond) {
        console.error('FAIL:', msg);
        process.exit(1);
    }
    console.log('PASS:', msg);
}

// 1. Check HTML for pitchAdvancedDrawer initial hidden state
assert(html.includes('id="pitchAdvancedDrawer" style="margin-top: 10px; display: none;" hidden'), 'pitchAdvancedDrawer is hidden by default in HTML');

// 2. Check HTML for 3-module direct bridges inside quickMixModal
assert(html.includes('data-open-module="viewNoise"'), 'Quick Mix contains direct bridge to Noise settings');
assert(html.includes('data-open-module="viewCR"'), 'Quick Mix contains direct bridge to CR settings');
assert(html.includes('data-open-module="viewCustomBinaural"'), 'Quick Mix contains direct bridge to Binaural settings');
assert(html.includes('data-open-module="viewTherapySuite"'), 'Quick Mix contains direct bridge to Full Therapy Suite');

// 3. Mock DOM & test syncToneMode logic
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
    return {
        id,
        tagName: tag.toUpperCase(),
        style: { display: '', setProperty: () => {}, getPropertyValue: () => '' },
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
        innerHTML: '',
        value: 'manual',
        checked: false,
        hidden: true,
        open: false,
        addEventListener: () => {},
        querySelectorAll: () => [],
        querySelector: () => null,
        appendChild: () => {}
    };
}

let mockCurrentMode = 'manual';

global.document = {
    getElementById: (id) => {
        if (!domElements[id]) domElements[id] = createMockElement(id);
        return domElements[id];
    },
    querySelectorAll: () => [],
    querySelector: (sel) => {
        if (sel && sel.includes('toneComponentMode')) {
            const el = createMockElement('toneModeRadio');
            el.value = mockCurrentMode;
            el.checked = true;
            return el;
        }
        return null;
    },
    documentElement: { style: { setProperty: () => {} } },
    addEventListener: () => {}
};

global.window = global;
global.window.addEventListener = () => {};

eval(appJs);

const advDrawer = document.getElementById('pitchAdvancedDrawer');

// Test 1: In manual / independent mode, drawer MUST be hidden
global.toneSlots[0].matched = true;
mockCurrentMode = 'manual';
global.syncToneMode();

assert(advDrawer.hidden === true, 'Drawer is hidden when mode is manual');
assert(advDrawer.style.display === 'none', 'Drawer display is none when mode is manual');

// Test 2: In overtones mode, drawer MUST be visible
mockCurrentMode = 'overtones';
global.syncToneMode();

assert(advDrawer.hidden === false, 'Drawer is unhidden when mode is overtones');
assert(advDrawer.style.display === 'block', 'Drawer display is block when mode is overtones');
assert(advDrawer.open === true, 'Drawer is open when mode is overtones');

console.log('\n✓ ALL OVERTONES & CREATE MIX TESTS PASSED 100%!');
process.exit(0);
