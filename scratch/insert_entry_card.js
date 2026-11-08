const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

const targetAnchor = '<!-- STREAMLINED CORE ACTION GATEWAYS -->';
const guidedMatchDashboardCard = `<!-- Beginner-Friendly Guided Pitch Match Gateway -->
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
        </div>\n\n        `;

if (!html.includes('id="cardGuidedMatchEntry"')) {
    html = html.replace(targetAnchor, guidedMatchDashboardCard + targetAnchor);
    fs.writeFileSync('index.html', html, 'utf8');
    console.log('Inserted cardGuidedMatchEntry successfully!');
} else {
    console.log('cardGuidedMatchEntry already exists.');
}
