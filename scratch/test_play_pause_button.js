const assert = require('assert');
const fs = require('fs');

console.log('=== Running Test Suite for Hearth Play / Pause Button ===\n');

// Mock DOM
function createMockElement(id) {
    return {
        id,
        classList: {
            classes: new Set(),
            add(c) { this.classes.add(c); },
            remove(c) { this.classes.delete(c); },
            contains(c) { return this.classes.has(c); },
            toggle(c, force) {
                if (force === undefined) {
                    if (this.contains(c)) this.remove(c); else this.add(c);
                } else if (force) this.add(c); else this.remove(c);
            }
        },
        style: {
            setProperty(k, v) { this[k] = v; },
            removeProperty(k) { delete this[k]; }
        },
        setAttribute(k, v) { this[k] = v; },
        getAttribute(k) { return this[k] || null; },
        removeAttribute(k) { delete this[k]; },
        textContent: '',
        innerHTML: ''
    };
}

const elements = {};
global.document = {
    getElementById: (id) => {
        if (!elements[id]) elements[id] = createMockElement(id);
        return elements[id];
    },
    querySelector: () => null,
    querySelectorAll: () => []
};

global.consumerState = {
    currentTrack: {
        name: 'Forest Air',
        sub: 'Forest Air • Comfort Blanket'
    },
    isPlayingHearth: false
};

// Load app.js functions under test
const appJs = fs.readFileSync('js/app.js', 'utf8');

// Extract updateHearthButtonUI
const fnMatch = appJs.match(/function updateHearthButtonUI\(isPlaying\)\s*\{[\s\S]*?\n\}/);
assert(fnMatch, 'updateHearthButtonUI must be found in app.js');
eval(fnMatch[0]);

// Test 1: updateHearthButtonUI(true) sets label to "Pause"
updateHearthButtonUI(true);
const hearthBtn = document.getElementById('btnHearthRelief');
const hearthLabel = document.getElementById('hearthLabel');
const hearthSublabel = document.getElementById('hearthSublabel');

assert.strictEqual(hearthBtn.classList.contains('playing'), true, 'Button must have .playing class');
assert.strictEqual(hearthLabel.textContent, 'Pause', 'Hearth button label must change to "Pause" when playing');
assert(hearthSublabel.textContent.includes('Forest Air • Active'), 'Sublabel must show active status');
assert.strictEqual(hearthBtn.getAttribute('aria-label'), 'Pause Relief', 'aria-label must be Pause Relief');
console.log('✓ Test 1 Passed: When playing, button becomes "Pause" with Active status');

// Test 2: updateHearthButtonUI(false) sets label back to "Tap for Relief"
updateHearthButtonUI(false);
assert.strictEqual(hearthBtn.classList.contains('playing'), false, 'Button must not have .playing class when paused');
assert.strictEqual(hearthLabel.textContent, 'Tap for Relief', 'Hearth button label must revert to "Tap for Relief"');
assert.strictEqual(hearthBtn.getAttribute('aria-label'), 'Tap for Relief', 'aria-label must revert to Tap for Relief');
console.log('✓ Test 2 Passed: When paused, button reverts to "Tap for Relief"');

// Test 3: Check style.css has playing pause indicator
const css = fs.readFileSync('style.css', 'utf8');
assert(css.includes('.hearth-circle-btn.playing .hearth-label::before'), 'style.css must include pause icon pseudo-element');
assert(css.includes('.sleep-circle-btn.playing #sleepHearthLabel::before'), 'style.css must include bedtime pause icon pseudo-element');
console.log('✓ Test 3 Passed: style.css provides distinct visual Pause styling');

console.log('\n=== ALL PLAY / PAUSE BUTTON TESTS PASSED 100%! ===');
