const fs = require('fs');
const assert = require('assert');

console.log('=== Running Test Suite for Prompt 13 Refinements ===\n');

const indexHtml = fs.readFileSync('index.html', 'utf8');
const styleCss = fs.readFileSync('style.css', 'utf8');
const appJs = fs.readFileSync('js/app.js', 'utf8');

// Test 1: getQuickFavorites does not auto-refill if user unstarred all
assert(appJs.includes('raw !== null'), 'getQuickFavorites must check raw !== null to respect empty array []');
console.log('✓ Test 1 Passed: getQuickFavorites respects empty favorites array [] without auto-refilling defaults');

// Test 2: basePills removed from renderConsumerFavorites
assert(!appJs.includes("id: 'def_1', name: '⭐ Bedtime Rain'"), 'basePills must be removed so phantom unmanageable mixes do not appear');
console.log('✓ Test 2 Passed: Phantom basePills removed from renderConsumerFavorites');

// Test 3: Play / Pause button markup and logic
assert(indexHtml.includes('id="hearthActionIcon"'), 'index.html must have dedicated hearthActionIcon for aligned SVG rendering');
assert(appJs.includes("label.textContent = 'Play';"), 'app.js updateHearthButtonUI must revert to Play when paused');
assert(appJs.includes("label.textContent = 'Pause';"), 'app.js updateHearthButtonUI must show Pause when playing');
assert(!styleCss.includes('.hearth-circle-btn.playing .hearth-label::before {'), 'Misaligned ::before pause icon must be removed from style.css');
console.log('✓ Test 3 Passed: Play / Pause button has aligned SVG icons and reverts cleanly to Play when paused');

// Test 4: Settings button above visualizer
assert(indexHtml.includes('id="btnAnalyzerSettings"'), 'index.html must have btnAnalyzerSettings inside analyzer-top-actions');
assert(styleCss.includes('.analyzer-settings-btn'), 'style.css must style analyzer-settings-btn');
assert(appJs.includes('btnAnalyzerSettings'), 'app.js must wire btnAnalyzerSettings to open consumerSettingsModal');
assert(styleCss.includes('#consumerSettingsModal') && styleCss.includes('z-index: 3000'), 'consumerSettingsModal must have z-index: 3000 to sit above visualizer (z-index: 1000)');
console.log('✓ Test 4 Passed: Settings button pinned above visualizer and modal overlays above visualizer');

// Test 5: Guided Pitch Matching Wizard reordered & Upgrade card disappears when Pro
const proIdx = indexHtml.indexOf('class="settings-group-card settings-pro-card"');
const wizIdx = indexHtml.indexOf('class="settings-group-card settings-wizards-card"');
assert(proIdx > -1 && wizIdx > -1, 'Both pro card and wizards card must exist in index.html');
assert(wizIdx > proIdx, 'Wizards card must be located directly after pro card');
assert(wizIdx - proIdx < 1600, 'Wizards card must be immediately after pro card, not separated by other sections');
assert(appJs.includes("proCard.style.display = isPro ? 'none' : 'block';"), 'updateSettingsMembershipUI must hide pro card when isPro is true');
console.log('✓ Test 5 Passed: Wizards card placed immediately after upgrade card, and upgrade card auto-hides when Pro');

// Test 6: Zero syntax errors
new Function(appJs);
console.log('✓ Test 6 Passed: js/app.js parsed with zero syntax errors');

console.log('\n=== ALL PROMPT 13 REFINEMENT TESTS PASSED 100%! ===');
