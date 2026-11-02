const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

const targetAnchor = '<div class="view-header-bar">';
const pitchGuidedSwitchBar = `<!-- Switch to Guided A/B Matcher Bar -->
        <div class="pitch-guided-switch-bar" style="margin-bottom: 14px; display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; background: rgba(0, 240, 255, 0.06); border: 1px solid rgba(0, 240, 255, 0.2); border-radius: 8px;">
            <div>
                <span style="font-size: 11px; font-weight: 700; color: var(--accent-cyan); text-transform: uppercase;">Prefer guided steps?</span>
                <div style="font-size: 12px; color: var(--text-secondary);">Use our 4-stage A/B comparison wizard to auto-detect your pitch.</div>
            </div>
            <button type="button" id="btnSwitchToGuidedMatch" class="analyzer-action-btn" style="background: rgba(0, 240, 255, 0.15); color: var(--accent-cyan); border-color: rgba(0, 240, 255, 0.4); font-weight: 600; padding: 5px 12px;">✨ Launch Guided Match</button>
        </div>\n\n        `;

const pmIdx = html.indexOf('id="viewPitchMatch"');
const barIdx = html.indexOf(targetAnchor, pmIdx);

if (barIdx !== -1 && !html.includes('id="btnSwitchToGuidedMatch"')) {
    // Insert right after view-header-bar closes or right before it
    const barEndIdx = html.indexOf('</div>', barIdx) + 6;
    html = html.slice(0, barEndIdx) + '\n\n        ' + pitchGuidedSwitchBar + html.slice(barEndIdx);
    fs.writeFileSync('index.html', html, 'utf8');
    console.log('Inserted btnSwitchToGuidedMatch successfully!');
} else {
    console.log('Already exists or not found');
}
