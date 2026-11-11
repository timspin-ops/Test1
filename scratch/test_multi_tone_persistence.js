// Simulation test for multi-tone persistence across reload
const fs = require('fs');

// Mock browser environment
const localStorageData = {};
global.localStorage = {
    getItem(k) { return localStorageData[k] !== undefined ? localStorageData[k] : null; },
    setItem(k, v) { localStorageData[k] = String(v); },
    removeItem(k) { delete localStorageData[k]; }
};

global.window = {
    addEventListener: () => {},
    location: { reload: () => {} }
};
global.document = {
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => []
};

// Evaluate relevant app logic
const DEFAULT_SOUND_ADV = {
    oscMode: 'standard',
    attack: 0.1,
    decay: 0.2,
    sustain: 0.8,
    release: 0.5,
    q: 1.0,
    fmRate: 0,
    fmDepth: 0,
    amRate: 0,
    amDepth: 0
};

let toneSlots = [
    { id: "tone-1", slotIndex: 0, label: "Tone 1", frequency: 6000, waveform: "sine", volume: 0.4, pan: 0, matched: false, active: false, adv: { ...DEFAULT_SOUND_ADV } },
    { id: "tone-2", slotIndex: 1, label: "Tone 2", frequency: 7500, waveform: "sine", volume: 0.4, pan: 0, matched: false, active: false, adv: { ...DEFAULT_SOUND_ADV } },
    { id: "tone-3", slotIndex: 2, label: "Tone 3", frequency: 9000, waveform: "sine", volume: 0.4, pan: 0, matched: false, active: false, adv: { ...DEFAULT_SOUND_ADV } }
];

// Read app.js functions directly or execute them
const appCode = fs.readFileSync('js/app.js', 'utf8');

// Test Step 1: User matches 3 tones
toneSlots[0].frequency = 6400;
toneSlots[0].matched = true;
toneSlots[0].active = true;

toneSlots[1].frequency = 7800;
toneSlots[1].matched = true;
toneSlots[1].active = true;

toneSlots[2].frequency = 9200;
toneSlots[2].matched = true;
toneSlots[2].active = true;

// Extract saveToneSlotsToStorage and hydrateToneSlotsState
eval(appCode.slice(appCode.indexOf('function saveToneSlotsToStorage()'), appCode.indexOf('window.saveToneSlotsToStorage = saveToneSlotsToStorage;')));
eval(appCode.slice(appCode.indexOf('function hydrateToneSlotsState()'), appCode.indexOf('function getActiveToneState()')));

saveToneSlotsToStorage();

console.log('Saved localStorage keys:');
console.log('tinie_matched_tones:', localStorage.getItem('tinie_matched_tones'));
console.log('tinie_primary_freq:', localStorage.getItem('tinie_primary_freq'));
console.log('tinie_profile_matched:', localStorage.getItem('tinie_profile_matched'));
console.log('tinie_tone_slots:', localStorage.getItem('tinie_tone_slots'));

// Test Step 2: Simulate browser refresh - reset memory toneSlots to clean defaults
toneSlots = [
    { id: "tone-1", slotIndex: 0, label: "Tone 1", frequency: 6000, waveform: "sine", volume: 0.4, pan: 0, matched: false, active: false, adv: { ...DEFAULT_SOUND_ADV } },
    { id: "tone-2", slotIndex: 1, label: "Tone 2", frequency: 7500, waveform: "sine", volume: 0.4, pan: 0, matched: false, active: false, adv: { ...DEFAULT_SOUND_ADV } },
    { id: "tone-3", slotIndex: 2, label: "Tone 3", frequency: 9000, waveform: "sine", volume: 0.4, pan: 0, matched: false, active: false, adv: { ...DEFAULT_SOUND_ADV } }
];

// Run hydration
hydrateToneSlotsState();

console.log('\nAfter hydrateToneSlotsState:');
toneSlots.forEach((t, i) => {
    console.log(`Tone ${i + 1}: freq=${t.frequency}, matched=${t.matched}, active=${t.active}`);
});

// Run restoreSavedSession logic
const rawData = localStorage.getItem('tinnitusSessionSave');
let isProfileMatched = (
    localStorage.getItem('tinie_profile_matched') === 'true' ||
    localStorage.getItem('tinie_pitch_matched_complete') === 'true' ||
    Boolean(parseFloat(localStorage.getItem('tinie_primary_freq'))) ||
    Boolean(toneSlots && toneSlots.some(t => t.matched))
);
if (rawData) {
    const state = JSON.parse(rawData);
    if (Array.isArray(state.tones) && state.tones.length > 0) {
        state.tones.forEach((saved, idx) => {
            if (idx < 3) {
                if (isProfileMatched) {
                    if (saved.frequency && Number(saved.frequency) > 0) {
                        toneSlots[idx].frequency = Number(saved.frequency);
                    }
                    toneSlots[idx].matched = Boolean(toneSlots[idx].matched || saved.matched);
                    toneSlots[idx].active = Boolean(toneSlots[idx].active || saved.active || saved.matched || toneSlots[idx].matched);
                }
            }
        });
    }
}

console.log('\nAfter restoreSavedSession:');
toneSlots.forEach((t, i) => {
    console.log(`Tone ${i + 1}: freq=${t.frequency}, matched=${t.matched}, active=${t.active}`);
});

const allThreePreserved = (
    toneSlots[0].matched === true && toneSlots[0].frequency === 6400 &&
    toneSlots[1].matched === true && toneSlots[1].frequency === 7800 &&
    toneSlots[2].matched === true && toneSlots[2].frequency === 9200
);

if (allThreePreserved) {
    console.log('\nSUCCESS: All 3 tones fully preserved across simulated refresh!');
} else {
    console.error('\nFAILURE: One or more tones were not preserved!');
    process.exit(1);
}
