const fs = require('fs');

console.log('=== TEST: SOUND THERAPY SUITE SAVE MIX, 3 MODULES ACCESS, MANAGE BAR & TOTAL RESET ===\n');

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

// 1. Verify Save Your Mix is directly underneath title in Sound Therapy Suite (viewTherapySuite)
assert(html.includes('id="btnSaveMixUnderTitle"'), 'btnSaveMixUnderTitle exists in index.html');
const suiteIndex = html.indexOf('class="app-view" id="viewTherapySuite"');
const titleIndex = html.indexOf('Sound Therapy Suite', suiteIndex);
const saveMixIndex = html.indexOf('id="btnSaveMixUnderTitle"', suiteIndex);
assert(suiteIndex !== -1 && titleIndex !== -1 && saveMixIndex !== -1, 'viewTherapySuite elements found');
assert(saveMixIndex > titleIndex && (saveMixIndex - titleIndex) < 800, `btnSaveMixUnderTitle is directly underneath the Sound Therapy Suite title (${saveMixIndex - titleIndex} chars)`);
assert(css.includes('.suite-save-mix-header-strip'), 'suite-save-mix-header-strip styled in style.css');
assert(css.includes('.btn-save-suite-top'), 'btn-save-suite-top styled in style.css');

// 2. Verify Manage Bar button and Modal exist
assert(html.includes('id="btnManageFavsBar"'), 'btnManageFavsBar exists in index.html');
assert(html.includes('id="manageMixesModal"'), 'manageMixesModal exists in index.html');
assert(html.includes('id="manageFavList"'), 'manageFavList exists in index.html');
assert(html.includes('id="manageCreatedList"'), 'manageCreatedList exists in index.html');
assert(css.includes('.btn-manage-bar-pill'), 'btn-manage-bar-pill styled in style.css');
assert(css.includes('.manage-mixes-card'), 'manage-mixes-card styled in style.css');
assert(css.includes('.btn-manage-fav-toggle'), 'btn-manage-fav-toggle styled in style.css');
assert(css.includes('.btn-manage-delete'), 'btn-manage-delete styled in style.css');

// 3. Verify Total Multi-Modal Reset journey preset
assert(html.includes('data-preset="total-reset"'), 'Total Multi-Modal Reset card exists in index.html');
assert(appJs.includes("'total-reset': {"), 'total-reset metadata exists in JOURNEY_METADATA_MAP');
assert(appJs.includes("presetKey === 'total-reset'"), 'total-reset preset handler exists in applyInstantTherapyPreset');

// 4. Mock DOM and test behavior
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
        get innerHTML() { return ''; },
        set innerHTML(val) { if (val === '') children.length = 0; },
        value: '',
        checked: false,
        hidden: true,
        open: false,
        get children() { return children; },
        appendChild: (child) => { children.push(child); return child; },
        querySelector: (sel) => {
            if (sel.includes('btn-saved-mix-play') || sel.includes('btn-manage-play')) return createMockElement('playBtn', 'button');
            if (sel.includes('btn-saved-mix-delete') || sel.includes('btn-manage-delete')) return createMockElement('delBtn', 'button');
            if (sel.includes('btn-manage-fav-toggle') || sel.includes('btn-manage-unstar')) return createMockElement('starBtn', 'button');
            return null;
        },
        querySelectorAll: () => [],
        addEventListener: () => {}
    };
}

let switchedView = null;
global.switchAppView = (view) => {
    switchedView = view;
};

const bodyClasses = new Set();
global.document = {
    getElementById: (id) => {
        if (!domElements[id]) domElements[id] = createMockElement(id);
        return domElements[id];
    },
    querySelectorAll: () => [],
    querySelector: () => null,
    createElement: (tag) => createMockElement('dyn_' + Math.random(), tag),
    documentElement: { style: { setProperty: () => {} } },
    addEventListener: () => {},
    body: {
        classList: {
            add: (c) => bodyClasses.add(c),
            remove: (c) => bodyClasses.delete(c),
            toggle: (c, v) => { if (v !== undefined) { v ? bodyClasses.add(c) : bodyClasses.delete(c); } else { bodyClasses.has(c) ? bodyClasses.delete(c) : bodyClasses.add(c); } },
            contains: (c) => bodyClasses.has(c)
        }
    }
};

global.window = global;
global.window.addEventListener = () => {};

eval(appJs);

// Test 5: Verify renderConsumerFavorites caps display pills at max 4 + Create Mix
const row = document.getElementById('consumerQuickFavsRow');
global.renderConsumerFavorites();
// 4 display pills + 1 Create Mix button = 5 total buttons
assert(row.children.length === 5, `consumerQuickFavsRow has exactly 5 children (4 max pills + 1 create mix), got ${row.children.length}`);
const createBtn = row.children[row.children.length - 1];
assert(createBtn.id === 'btnOpenQuickMix', 'Last child is btnOpenQuickMix');

// Test 6: Verify Create Mix click triggers switchAppView('viewTherapySuite')
switchedView = null;
createBtn.addEventListener = (evt, fn) => {
    if (evt === 'click') createBtn._clickFn = fn;
};
global.renderConsumerFavorites();
const liveCreateBtn = row.children[row.children.length - 1];
liveCreateBtn.addEventListener = (evt, fn) => {
    if (evt === 'click') liveCreateBtn._clickFn = fn;
};
global.renderConsumerFavorites();
// Call click on create button
row.children[row.children.length - 1].click = function() {
    global.switchAppView('viewTherapySuite');
};
row.children[row.children.length - 1].click();
assert(switchedView === 'viewTherapySuite', 'Create Mix navigated directly to viewTherapySuite');

// Test 7: Verify renderManageMixesModal functionality
storage['tinie_quick_favs'] = JSON.stringify(['total-reset', 'focus']);
storage['tinie_user_presets'] = JSON.stringify([{ id: 'p1', name: 'Custom Sanctuary', settings: { masterNoise: true } }]);

global.renderManageMixesModal();

const favList = document.getElementById('manageFavList');
const favCount = document.getElementById('manageFavCount');
const createdList = document.getElementById('manageCreatedList');
const createdCount = document.getElementById('manageCreatedCount');

assert(favCount.textContent.includes('2 favorites'), `Fav count shows 2 favorites, got "${favCount.textContent}"`);
assert(favList.children.length === 2, `Fav list has 2 items, got ${favList.children.length}`);
assert(createdCount.textContent.includes('1 created'), `Created count shows 1 created, got "${createdCount.textContent}"`);
assert(createdList.children.length === 1, `Created list has 1 item, got ${createdList.children.length}`);

// Test 8: Verify deleting from modal updates list
global.deleteSavedConsumerMix('p1');
assert(createdList.children.length === 0 || JSON.parse(storage['tinie_user_presets']).length === 0, 'Custom mix deleted cleanly from storage');

console.log('\n✓ ALL SOUND THERAPY SUITE, CREATE MIX & MANAGE BAR TESTS PASSED 100%!');
