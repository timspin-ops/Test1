const fs = require('fs');
const { tabBarHTML, guidedMatchingHTML, onboardingHTML } = require('./prepare_html');

// 1. Read index.html
let html = fs.readFileSync('index.html', 'utf8');

// Update Title and remove medical wording
html = html.replace(
    '<title>Tinie: Tinnitus Relief Core — Acoustic Sound Therapy Suite</title>',
    '<title>Tinie: Acoustic Soundscape & Wellness Companion</title>'
);

// Add Guided Match Entry Card to viewDashboard right after pitchMatchedSummaryRow
const targetCardPoint = '</div>\n\n        <!-- 3. Primary Dashboard Gateways';
const guidedMatchDashboardCard = `
        <!-- Beginner-Friendly Guided Pitch Match Gateway -->
        <div class="guided-match-entry-card" id="cardGuidedMatchEntry" style="margin-bottom: 14px; padding: 14px 16px; background: linear-gradient(135deg, rgba(0, 240, 255, 0.08) 0%, rgba(99, 102, 241, 0.06) 100%); border: 1px solid rgba(0, 240, 255, 0.28); border-radius: var(--radius-md); display: flex; justify-content: space-between; align-items: center; gap: 12px; cursor: pointer;" role="button" tabindex="0">
            <div style="display: flex; align-items: center; gap: 12px;">
                <span style="font-size: 26px;">✨</span>
                <div>
                    <div style="font-size: 10px; font-weight: 800; color: var(--accent-cyan); text-transform: uppercase; letter-spacing: 0.5px;">BEGINNER-FRIENDLY WIZARD</div>
                    <div style="font-size: 15px; font-weight: 700; color: #fff; margin-top: 2px;">Guided A/B Sound Matcher</div>
                    <div style="font-size: 11px; color: var(--text-muted); margin-top: 1px;">Tune your personal frequency in 4 simple A/B listening steps.</div>
                </div>
            </div>
            <button type="button" id="btnLaunchGuidedMatch" class="analyzer-action-btn" style="background: var(--accent-cyan); color: #000; font-weight: 700; border: none; padding: 7px 14px; white-space: nowrap; pointer-events: none;">Start Tuning</button>
        </div>
`;

if (!html.includes('id="cardGuidedMatchEntry"')) {
    html = html.replace(targetCardPoint, guidedMatchDashboardCard + '\n' + targetCardPoint);
}

// Add Switch to Guided Match Bar inside viewPitchMatch
const pitchMatchAnchor = 'id="viewPitchMatch">\n        <div class="deck-header-row">';
const pitchGuidedSwitchBar = `id="viewPitchMatch">
        <!-- Switch to Guided A/B Matcher Bar -->
        <div class="pitch-guided-switch-bar" style="margin-bottom: 14px; display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; background: rgba(0, 240, 255, 0.06); border: 1px solid rgba(0, 240, 255, 0.2); border-radius: 8px;">
            <div>
                <span style="font-size: 11px; font-weight: 700; color: var(--accent-cyan); text-transform: uppercase;">Prefer guided steps?</span>
                <div style="font-size: 12px; color: var(--text-secondary);">Use our 4-stage A/B comparison wizard to auto-detect your pitch.</div>
            </div>
            <button type="button" id="btnSwitchToGuidedMatch" class="analyzer-action-btn" style="background: rgba(0, 240, 255, 0.15); color: var(--accent-cyan); border-color: rgba(0, 240, 255, 0.4); font-weight: 600; padding: 5px 12px;">✨ Launch Guided Match</button>
        </div>
        <div class="deck-header-row">`;

if (!html.includes('id="btnSwitchToGuidedMatch"')) {
    html = html.replace(pitchMatchAnchor, pitchGuidedSwitchBar);
}

// Update Pro Paywall wording to remove medical/neuromodulation terms
html = html.replace(
    'acoustic neuromodulation soundscapes &amp; high-definition nature audio',
    'personalized frequency-carved soundscapes &amp; high-definition nature audio'
);
html = html.replace(
    'Acoustic CR Neuromodulation',
    'Rhythmic Tone Clusters (Acoustic CR)'
);
html = html.replace(
    'Coordinated acoustic tone sequences designed for auditory focus and neural sound habituation.',
    'Patterned acoustic sequences designed for auditory ease and sound habituation.'
);

// Insert iOS Tab Bar, Guided Matching Modal, and Onboarding Modal right before <!-- Scripts -->
const scriptsAnchor = '<!-- Scripts -->';
if (!html.includes('id="iosTabBar"')) {
    const injection = tabBarHTML + '\n\n' + guidedMatchingHTML + '\n\n' + onboardingHTML + '\n\n';
    html = html.replace(scriptsAnchor, injection + scriptsAnchor);
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('index.html updated successfully!');
