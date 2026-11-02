const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('Testing Setting Info Buttons and Timbre Notes...');

// 1. Check index.html
const indexHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

// Find all data-setting-info attributes
const settingInfoBtnRegex = /class="[^"]*setting-info-btn[^"]*"[^>]*data-setting-info="([^"]+)"|data-setting-info="([^"]+)"[^>]*class="[^"]*setting-info-btn[^"]*"/g;
let match;
const foundKeys = [];
while ((match = settingInfoBtnRegex.exec(indexHtml)) !== null) {
    foundKeys.push(match[1] || match[2]);
}

console.log(`Found ${foundKeys.length} setting info buttons in index.html:`, foundKeys);
assert.strictEqual(foundKeys.length, 16, 'Expected exactly 16 setting info buttons in index.html');

// Expected keys
const expectedKeys = [
    'octaveCheck',
    'pitchWaveform',
    'harmonicOvertones',
    'hapticIntensity',
    'noiseType',
    'notchWidth',
    'spatialOrbit',
    'therapyRange',
    'crDuration',
    'crVoiceCount',
    'crSweepDirection',
    'binauralCarrier',
    'binauralBeatFreq',
    'gamma40Notch',
    'gamma40SoundType',
    'gamma40Depth'
];

expectedKeys.forEach(k => {
    assert(foundKeys.includes(k), `Missing setting-info button for key: ${k}`);
});

// Check timbre notes in index.html
const timbreNotes = indexHtml.match(/class="timbre-matching-note"/g) || [];
console.log(`Found ${timbreNotes.length} timbre-matching-note elements in index.html`);
assert.strictEqual(timbreNotes.length, 3, 'Expected exactly 3 timbre matching notes (Pitch Deck, Wizard Step 2, Completion Modal)');

// Check modal element exists
assert(indexHtml.includes('id="settingInfoModal"'), 'Missing #settingInfoModal in index.html');
assert(indexHtml.includes('id="settingInfoCategory"'), 'Missing #settingInfoCategory');
assert(indexHtml.includes('id="settingInfoTitle"'), 'Missing #settingInfoTitle');
assert(indexHtml.includes('id="settingInfoWhat"'), 'Missing #settingInfoWhat');
assert(indexHtml.includes('id="settingInfoWhy"'), 'Missing #settingInfoWhy');
assert(indexHtml.includes('id="settingInfoSuggested"'), 'Missing #settingInfoSuggested');
assert(indexHtml.includes('id="closeSettingInfoBtn"'), 'Missing #closeSettingInfoBtn');
assert(indexHtml.includes('id="btnDismissSettingInfo"'), 'Missing #btnDismissSettingInfo');

// 2. Check js/app.js dictionary and functionality
const appJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');

// Mock DOM environment to test dictionary & functions
const elements = {};
function createMockEl(id, tagName = 'div') {
    return {
        id,
        tagName: tagName.toUpperCase(),
        hidden: false,
        textContent: '',
        style: {},
        classList: {
            add: () => {},
            remove: () => {},
            contains: () => false
        },
        setAttribute: () => {},
        getAttribute: () => null,
        addEventListener: () => {}
    };
}

const mockIds = [
    'settingInfoModal', 'settingInfoCategory', 'settingInfoTitle',
    'settingInfoWhat', 'settingInfoWhy', 'settingInfoSuggested',
    'closeSettingInfoBtn', 'btnDismissSettingInfo'
];
mockIds.forEach(id => {
    elements[id] = createMockEl(id);
});

global.document = {
    getElementById: (id) => elements[id] || null,
    addEventListener: () => {},
    querySelectorAll: () => [],
    querySelector: () => null
};
global.window = {};

// Evaluate the SETTING_INFO_DICTIONARY and modal functions
// Extract the code block from appJs
const dictStart = appJs.indexOf('const SETTING_INFO_DICTIONARY = {');
const searchPhrase = 'window.initSettingInfoModal = initSettingInfoModal;';
const dictEnd = appJs.indexOf(searchPhrase, dictStart);
assert(dictStart > -1 && dictEnd > -1, 'Could not find SETTING_INFO_DICTIONARY block in js/app.js');

const evalCode = appJs.substring(dictStart, dictEnd + searchPhrase.length);
eval(evalCode);

const dict = global.window.SETTING_INFO_DICTIONARY;
assert(dict, 'SETTING_INFO_DICTIONARY was not exported to window');

expectedKeys.forEach(k => {
    assert(dict[k], `Missing dictionary entry for key: ${k}`);
    assert(dict[k].category, `Missing category for key: ${k}`);
    assert(dict[k].title, `Missing title for key: ${k}`);
    assert(dict[k].what, `Missing what for key: ${k}`);
    assert(dict[k].why, `Missing why for key: ${k}`);
    assert(dict[k].suggested, `Missing suggested for key: ${k}`);
    console.log(`✓ [${dict[k].category}] ${dict[k].title}: ${dict[k].suggested.slice(0, 30)}...`);
});

// Test open and close
const openModal = global.window.openSettingInfoModal;
const closeModal = global.window.closeSettingInfoModal;

assert(typeof openModal === 'function', 'openSettingInfoModal is not a function');
assert(typeof closeModal === 'function', 'closeSettingInfoModal is not a function');

// Test opening notchWidth
elements.settingInfoModal.hidden = true;
openModal('notchWidth');
assert.strictEqual(elements.settingInfoModal.hidden, false, 'Modal should not be hidden after open');
assert.strictEqual(elements.settingInfoTitle.textContent, 'Notch Filter Width (Octaves)');
assert(elements.settingInfoWhat.textContent.length > 10, 'What text should be populated');
assert(elements.settingInfoWhy.textContent.length > 10, 'Why text should be populated');
assert(elements.settingInfoSuggested.textContent.length > 5, 'Suggested text should be populated');

// Test closing
closeModal();
assert.strictEqual(elements.settingInfoModal.hidden, true, 'Modal should be hidden after close');

console.log('\n✓ ALL SETTING INFO & TIMBRE NOTE TESTS PASSED SUCCESSFULLY!');
