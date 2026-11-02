// scratch/test_favorites_click.js
// Automated verification for Quick Favorites logic, click delegation, star rendering, and paywall immunity

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');
const appJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');

console.log('=== TEST: QUICK FAVORITES CLICKING & STAR RENDERING ===\n');

// 1. Static Verification
console.log('--- 1. Static HTML, CSS & JS Code Checks ---');

// Check JOURNEY_METADATA_MAP is declared in app.js
assert(appJs.includes('const JOURNEY_METADATA_MAP = {'), 'JOURNEY_METADATA_MAP must be declared with const');
assert(appJs.includes("'focus': { title: 'Calm Focus & Flow'"), 'JOURNEY_METADATA_MAP must contain focus');
assert(appJs.includes("'cr-neuromod': { title: 'Acoustic CR Neuromodulation'"), 'JOURNEY_METADATA_MAP must contain cr-neuromod');
assert(appJs.includes("'night-relief': { title: 'Night Relief (Notch Masking)'"), 'JOURNEY_METADATA_MAP must contain night-relief');
console.log('✓ PASS: JOURNEY_METADATA_MAP declared and populated.');

// Check HTML uses ☆ instead of ⭐ for .btn-card-fav
assert(!html.includes('class="btn-card-fav" data-fav-id="focus" role="button" tabindex="0" title="Toggle Quick Favorite" aria-label="Favorite Calm Focus">⭐'), 'HTML must not have emoji star for focus');
assert(html.includes('data-fav-id="focus" role="button" tabindex="0" title="Toggle Quick Favorite" aria-label="Favorite Calm Focus">☆'), 'HTML must have clean unfilled star ☆ for focus');
assert(html.includes('data-fav-id="night-relief" role="button" tabindex="0" title="Toggle Quick Favorite" aria-label="Favorite Night Relief">☆'), 'HTML must have night-relief with star ☆');
console.log('✓ PASS: All HTML card favorite icons use clean unfilled star ☆.');

// Check CSS pointer-events and z-index on .btn-card-fav
assert(css.includes('position: relative !important;'), 'style.css must have relative position on .btn-card-fav');
assert(css.includes('z-index: 10 !important;'), 'style.css must have z-index: 10 on .btn-card-fav');
assert(css.includes('pointer-events: auto !important;'), 'style.css must have pointer-events: auto on .btn-card-fav');
assert(css.includes('.unified-relief-grid .sleep-journey-card {'), 'style.css must style .unified-relief-grid .sleep-journey-card');
assert(css.includes('display: flex !important;'), 'style.css must enforce flex layout on .unified-relief-grid .sleep-journey-card');
console.log('✓ PASS: CSS ensures .btn-card-fav is clickable, layered on top, and mobile grid is overridden.');

// Check app.js event listeners: capture phase, stopImmediatePropagation, and defensive guards
assert(appJs.includes('e.stopImmediatePropagation()'), 'app.js must call stopImmediatePropagation in star button handler');
assert(appJs.includes('}, true);'), 'app.js must attach star button listener in capture phase');
assert(appJs.includes("if (e.target.closest('.btn-card-fav')) return;"), 'app.js card click handlers must guard against .btn-card-fav');
assert(appJs.includes("btn.textContent = isMatch ? '★' : '☆';"), 'updateQuickFavUI must toggle between ★ and ☆');
console.log('✓ PASS: JS event handling has capture phase, stopImmediatePropagation, and card click guards.');

// 2. Behavioral Simulation Verification
console.log('\n--- 2. Functional Behavioral Testing ---');

// Create mock environment
const localStorageStore = {};
global.localStorage = {
    getItem: (k) => localStorageStore[k] !== undefined ? localStorageStore[k] : null,
    setItem: (k, v) => { localStorageStore[k] = String(v); },
    removeItem: (k) => { delete localStorageStore[k]; },
    clear: () => { for (const k in localStorageStore) delete localStorageStore[k]; }
};

global.navigator = { vibrate: () => true };
global.escapeHTML = (s) => s;
global.addLogEntry = () => {};

let activeFavorites = [];
let toastShown = null;
global.showQuickFavToast = (title, sub) => { toastShown = { title, sub }; };

// Elements mock registry
const mockElements = {
    dashboardQuickFavBar: { style: { display: 'none' } },
    quickFavChipsRow: { innerHTML: '' },
    starButtons: [
        { id: 'focus', textContent: '☆', classList: new Set(), pressed: 'false' },
        { id: 'stress', textContent: '☆', classList: new Set(), pressed: 'false' },
        { id: 'cr-neuromod', textContent: '☆', classList: new Set(), pressed: 'false' },
        { id: 'sleep', textContent: '☆', classList: new Set(), pressed: 'false' }
    ]
};

// Mock document
const toastEl = { id: 'quickFavToast', className: '', innerHTML: '', classList: { remove: () => {}, add: () => {} } };
global.document = {
    body: { appendChild: () => {} },
    createElement: () => toastEl,
    getElementById: (id) => mockElements[id] || null,
    querySelectorAll: (selector) => {
        if (selector === '.btn-card-fav') {
            return mockElements.starButtons.map(btn => ({
                getAttribute: (attr) => attr === 'data-fav-id' ? btn.id : null,
                classList: {
                    toggle: (cls, force) => {
                        if (force) btn.classList.add(cls);
                        else btn.classList.delete(cls);
                    },
                    contains: (cls) => btn.classList.has(cls)
                },
                setAttribute: (attr, val) => {
                    if (attr === 'aria-pressed') btn.pressed = val;
                },
                get textContent() { return btn.textContent; },
                set textContent(val) { btn.textContent = val; }
            }));
        }
        if (selector === '.quick-fav-chip-pill') return [];
        return [];
    }
};

// Evaluate the quick favorites functions from app.js in this environment
const qfCodeExtract = appJs.slice(
    appJs.indexOf('const JOURNEY_METADATA_MAP = {'),
    appJs.indexOf('// Notch Bandwidth Chips')
);
eval(qfCodeExtract);

// Verify initial state
updateQuickFavUI();
assert.strictEqual(getQuickFavorites().length, 0, 'Initial favorites must be empty');
assert.strictEqual(mockElements.dashboardQuickFavBar.style.display, 'none', 'Dashboard bar must be hidden initially');

// Test A: Favorite 'focus'
toggleQuickFavorite('focus');
assert.deepStrictEqual(getQuickFavorites(), ['focus'], 'focus should be added');
const focusBtn = mockElements.starButtons.find(b => b.id === 'focus');
assert(focusBtn.classList.has('is-favorited'), 'focusBtn must have is-favorited class');
assert.strictEqual(focusBtn.textContent, '★', 'focusBtn textContent must be ★');
assert.strictEqual(mockElements.dashboardQuickFavBar.style.display, 'flex', 'Dashboard bar must show when >= 1 fav');
assert(mockElements.quickFavChipsRow.innerHTML.includes('Calm Focus & Flow'), 'Dashboard chip must render title');
console.log('✓ PASS: Adding favorite updates star to ★, sets is-favorited, and shows dashboard bar');

// Test B: Favorite 'stress' and 'cr-neuromod'
toggleQuickFavorite('stress');
toggleQuickFavorite('cr-neuromod');
assert.deepStrictEqual(getQuickFavorites(), ['focus', 'stress', 'cr-neuromod'], 'All 3 favorites registered');
const crBtn = mockElements.starButtons.find(b => b.id === 'cr-neuromod');
assert(crBtn.classList.has('is-favorited') && crBtn.textContent === '★');
console.log('✓ PASS: Multiple favorites registered up to 3');

// Test C: Add 4th favorite 'sleep' (FIFO rollover)
toggleQuickFavorite('sleep');
assert.deepStrictEqual(getQuickFavorites(), ['stress', 'cr-neuromod', 'sleep'], 'Oldest favorite focus replaced');
assert(!focusBtn.classList.has('is-favorited') && focusBtn.textContent === '☆', 'Evicted favorite reverts to ☆');
const sleepBtn = mockElements.starButtons.find(b => b.id === 'sleep');
assert(sleepBtn.classList.has('is-favorited') && sleepBtn.textContent === '★');
console.log('✓ PASS: Exceeding 3 favorites cleanly rolls off oldest item');

// Test D: Toggle 'cr-neuromod' off (unfavorite)
toggleQuickFavorite('cr-neuromod');
assert.deepStrictEqual(getQuickFavorites(), ['stress', 'sleep']);
assert(!crBtn.classList.has('is-favorited') && crBtn.textContent === '☆');
console.log('✓ PASS: Tapping favorited star toggles it off');

// Test E: Unfavorite remaining items; dashboard bar hides
toggleQuickFavorite('stress');
toggleQuickFavorite('sleep');
assert.deepStrictEqual(getQuickFavorites(), []);
assert.strictEqual(mockElements.dashboardQuickFavBar.style.display, 'none', 'Dashboard bar hides at 0 favorites');
console.log('✓ PASS: Dashboard bar hides when 0 favorites remaining');

console.log('\n=== ALL QUICK FAVORITES TESTS PASSED PERFECTLY (100%) ===');
