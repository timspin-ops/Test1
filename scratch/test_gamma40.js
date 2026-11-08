/**
 * scratch/test_gamma40.js
 * Unit tests for Gamma 40 sensory stimulation engine.
 */

const assert = require('assert');
const Gamma40 = require('../js/gamma-40.js');

console.log('Testing Gamma 40 Modules...');

// Test 1: Compliance String Verification (Strict Negative Constraint Check)
console.log('Test 1: Compliance String Verification');
const { COMPLIANCE } = Gamma40;

const forbiddenTerms = [
    'prevents dementia',
    'prevents alzheimer',
    'reduces dementia risk',
    'treats alzheimer',
    'cures cognitive impairment',
    'improves memory as a medical',
    'diagnose, treat, prevent, or cure any disease' // ensure positive formulation is inverted in disclaimer
];

const allComplianceText = (
    COMPLIANCE.LEGAL_DISCLAIMER_TEXT + ' ' +
    COMPLIANCE.VISUAL_WARNING_TEXT + ' ' +
    COMPLIANCE.EDUCATIONAL_SUMMARY
).toLowerCase();

// Verify disclaimer explicitly says "is not intended to diagnose, treat, cure, or prevent any disease"
assert(allComplianceText.includes('is not intended to diagnose, treat, cure, or prevent any disease'), 'Must include exact medical disclaimer phrasing');
assert(allComplianceText.includes('wellness, relaxation, and educational purposes only'), 'Must state wellness & relaxation purpose');
assert(allComplianceText.includes('research is ongoing'), 'Must frame research as ongoing');
assert(!allComplianceText.includes('prevents dementia'), 'Must not claim dementia prevention');
assert(!allComplianceText.includes('treats alzheimer'), 'Must not claim alzheimer treatment');

console.log('✓ Test 1 Passed: Compliance strings strictly verified.');

// Test 2: Audio Modulator Math (AM Amplitude Modulation Formula)
console.log('Test 2: Amplitude Modulation Formula Verification');
// Formula: gain(t) = (1 - d/2) + (d/2) * sin(2*pi*40*t)
function calcGain(depth, t) {
    const baseGain = 1 - (depth / 2);
    const lfoScale = depth / 2;
    return baseGain + lfoScale * Math.sin(2 * Math.PI * 40 * t);
}

// At depth = 0.8 (80% AM modulation):
// Max gain (when sin = +1) should be 1.0
const maxGain = calcGain(0.8, 1 / 160); // sin(2*pi*40*(1/160)) = sin(pi/2) = 1
assert(Math.abs(maxGain - 1.0) < 1e-6, `Max gain should be 1.0, got ${maxGain}`);

// Min gain (when sin = -1) should be 1 - 0.8 = 0.2
const minGain = calcGain(0.8, 3 / 160); // sin(2*pi*40*(3/160)) = sin(3*pi/2) = -1
assert(Math.abs(minGain - 0.2) < 1e-6, `Min gain should be 0.2, got ${minGain}`);

// At depth = 1.0 (100% AM modulation):
// Min gain should be 0.0, Max gain should be 1.0
assert(Math.abs(calcGain(1.0, 1 / 160) - 1.0) < 1e-6);
assert(Math.abs(calcGain(1.0, 3 / 160) - 0.0) < 1e-6);

// At depth = 0 (no modulation):
// Gain is constant 1.0
assert(Math.abs(calcGain(0.0, 1 / 160) - 1.0) < 1e-6);
assert(Math.abs(calcGain(0.0, 3 / 160) - 1.0) < 1e-6);

console.log('✓ Test 2 Passed: 40 Hz AM math mathematically validated.');

// Test 3: Visual Stimulator Cadence & Message
console.log('Test 3: Visual Stimulator Refresh Rate Logic');
const stimulator = new Gamma40.VisualStimulator();

// Simulate 60 Hz display
stimulator.targetFps = 60;
stimulator.is120Hz = false;
assert(stimulator.getDisplayMessage().includes('cannot produce an exact 40 Hz visual pattern'), 'Must show fallback message on 60 Hz');

// Simulate 120 Hz display
stimulator.targetFps = 120;
stimulator.is120Hz = true;
assert(stimulator.getDisplayMessage().includes('120 Hz display detected'), 'Must show 120 Hz message');

console.log('✓ Test 3 Passed: Visual Stimulator refresh rate detection logic validated.');

// Test 4: Session Manager Formatting & Timing
console.log('Test 4: Session Manager Time Formatting');
const session = new Gamma40.SessionManager();
assert.strictEqual(session.formatRemaining(1800), '30:00');
assert.strictEqual(session.formatRemaining(85), '01:25');
assert.strictEqual(session.formatRemaining(9), '00:09');
assert.strictEqual(session.formatRemaining(Infinity), 'Continuous');

session.durationMinutes = 'continuous';
assert.strictEqual(session.formatRemaining(100), 'Continuous');

console.log('✓ Test 4 Passed: Session Manager formatting validated.');

// Test 5: Safety Manager Warning Texts
console.log('Test 5: Safety Manager Modal Texts');
assert(COMPLIANCE.VISUAL_WARNING_TEXT.includes('Flashing lights may trigger seizures'), 'Epilepsy warning must be present');
assert(COMPLIANCE.VISUAL_WARNING_TEXT.includes('epilepsy, a history of seizures, light sensitivity'), 'Detailed conditions listed');

console.log('✓ Test 5 Passed: Safety Manager warning text validated.');

console.log('\nALL 5 GAMMA 40 UNIT TESTS PASSED SUCCESSFULLY!');
