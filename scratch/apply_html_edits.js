const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

// 1. Add btnQuickCollapseVisualizer to analyzer-top-actions
if (!html.includes('id="btnQuickCollapseVisualizer"')) {
    html = html.replace(
        '<button id="fullscreenBtn" type="button" class="analyzer-action-btn"',
        '<button id="btnQuickCollapseVisualizer" type="button" class="analyzer-action-btn" aria-label="Hide Visualizer" title="Collapse &amp; hide visualizer">\n                <span>✕ Hide</span>\n            </button>\n            <button id="fullscreenBtn" type="button" class="analyzer-action-btn"'
    );
}

// 2. Add btnHeaderToggleVisualizer to consumer-header-actions
if (!html.includes('id="btnHeaderToggleVisualizer"')) {
    html = html.replace(
        '<button type="button" class="consumer-header-pill-btn" id="btnHeaderProgress"',
        '<button type="button" class="consumer-header-pill-btn" id="btnHeaderToggleVisualizer" aria-label="Toggle Sound Visualizer" title="Toggle Sound Wave Visualizer">\n                <span>👁️ Visualizer</span>\n            </button>\n            <button type="button" class="consumer-header-pill-btn" id="btnHeaderProgress"'
    );
}

// 3. Home banner buttons
html = html.replace(
    '<span>⚡ 30s Quick Match</span>',
    '<span>⚡ Quick Match (Slide &amp; Lock-in)</span>'
);
html = html.replace(
    '<span>🔬 Detailed Wizard</span>',
    '<span>🔬 Detailed Match (Adaptive A/B)</span>'
);

// 4. cardFindSoundWizard buttons
html = html.replace(
    '<span>⚡ 30s Quick Match</span>',
    '<span>⚡ Quick Match (Slide &amp; Lock-in)</span>'
);
html = html.replace(
    '<span>🔬 Detailed Wizard</span>',
    '<span>🔬 Detailed Match (Adaptive A/B)</span>'
);

// 5. gatePitchMatch buttons
html = html.replace(
    '<span>30-Second Quick Match</span>',
    '<span>Quick Match (Slide &amp; Lock-in)</span>'
);
html = html.replace(
    '<span style="font-size: 9px; padding: 1px 6px; background: rgba(245, 158, 11, 0.25); border-radius: 4px; color: #fde68a;">FAST RELIEF</span>',
    '<span style="font-size: 9px; padding: 1px 6px; background: rgba(245, 158, 11, 0.25); border-radius: 4px; color: #fde68a;">SLIDE &amp; LOCK-IN</span>'
);
html = html.replace(
    'Interactive slider &amp; sound character presets to match in seconds.',
    'Slide the analog frequency slider to match your ringing tone and lock in with 1 tap.'
);
html = html.replace(
    '<span>Detailed Precision Wizard</span>',
    '<span>Detailed Match (Adaptive A/B)</span>'
);
html = html.replace(
    'Scientific two-alternative forced choice bracket test to pinpoint frequency.',
    'Scientific two-alternative forced-choice comparisons (Tone A vs Tone B) to verify pitch.'
);

// 6. Settings modal buttons
html = html.replace(
    '&#9889; 30s Quick Match',
    '&#9889; Quick Match (Slide &amp; Lock-in)'
);
html = html.replace(
    '&#128300; Detailed 2AFC Wizard',
    '&#128300; Detailed Match (Adaptive A/B)'
);

// 7. crMatchRequiredModal buttons
html = html.replace(
    '<strong>Use Guided Setup Wizard (Recommended)</strong>',
    '<strong>⚡ Quick Match (Slide &amp; Lock-in)</strong>'
);
html = html.replace(
    '<span>Step-by-step volume baseline calibration, interactive frequency sweep, and automatic protocol setup.</span>',
    '<span>Slide the intuitive frequency dial, listen, and lock in your tone in seconds.</span>'
);
html = html.replace(
    '<strong>Match Tone 1 Manually</strong>',
    '<strong>🔬 Detailed Match (Adaptive A/B)</strong>'
);
html = html.replace(
    '<span>Use the pitch slider and stepper buttons in Card 1 to match your tone and click "Match Tone 1".</span>',
    '<span>Scientific Tone A vs Tone B comparisons with octave and harmonic check.</span>'
);

fs.writeFileSync('index.html', html, 'utf8');
console.log('Successfully updated index.html!');
