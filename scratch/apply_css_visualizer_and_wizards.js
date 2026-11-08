const fs = require('fs');

console.log('=== Updating style.css for Visualizer, Hearth Button & Wizards ===');

let css = fs.readFileSync('style.css', 'utf8');

// 1. Constrain #stickyAnalyzer and remove overflow / overlap
const stickyAnalyzerRegex = /#stickyAnalyzer\s*\{[^}]*\}/;
if (stickyAnalyzerRegex.test(css)) {
    css = css.replace(stickyAnalyzerRegex, `#stickyAnalyzer {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 1000;
    height: 220px !important;
    max-height: 220px !important;
    overflow: hidden;
    background: rgba(7, 12, 22, 0.96);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border-bottom: 1px solid var(--border-cyan);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.7);
    padding: 6px 14px 4px 14px;
    display: flex;
    flex-direction: column;
    transform: translateY(0);
    opacity: 1;
    pointer-events: auto;
    transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1),
                opacity 0.35s cubic-bezier(0.22, 1, 0.36, 1);
    will-change: transform, opacity;
}`);
    console.log('✓ Updated #stickyAnalyzer with strict bounds and overflow:hidden');
}

// 2. Set strict heights on #analyzer (Waterfall) and #spectrumLine
const analyzerCanvasRegex = /#analyzer\s*\{[^}]*\}/;
if (analyzerCanvasRegex.test(css)) {
    css = css.replace(analyzerCanvasRegex, `#analyzer {
    flex: none !important;
    height: var(--waterfallH, 86px) !important;
    min-height: 40px !important;
    max-height: 110px !important;
    width: 100%;
    background: #02060d;
    border-radius: var(--radius-sm);
    display: block;
}`);
    console.log('✓ Updated #analyzer (waterfall) height bounds');
}

const spectrumCanvasRegex = /#spectrumLine\s*\{[^}]*\}/;
if (spectrumCanvasRegex.test(css)) {
    css = css.replace(spectrumCanvasRegex, `#spectrumLine {
    flex: none !important;
    height: var(--spectrumH, 62px) !important;
    min-height: 38px !important;
    max-height: 108px !important;
    width: 100%;
    background: #02060d;
    border-radius: var(--radius-sm);
    display: block;
}`);
    console.log('✓ Updated #spectrumLine (spectrum) height bounds');
}

// 3. Compact splitter grip
const splitGripRegex = /\.analyzer-split-grip\s*\{[^}]*\}/;
if (splitGripRegex.test(css)) {
    css = css.replace(splitGripRegex, `.analyzer-split-grip {
    flex: none;
    height: 18px;
    margin: 2px 0;
    cursor: row-resize;
    cursor: ns-resize;
    touch-action: none;
    display: flex;
    align-items: center;
    justify-content: center;
    user-select: none;
    position: relative;
    border-radius: var(--radius-sm);
    background: rgba(15, 23, 42, 0.85);
    border-top: 1px dashed rgba(0, 240, 255, 0.25);
    border-bottom: 1px dashed rgba(0, 240, 255, 0.25);
    transition: background 0.15s, border-color 0.15s, box-shadow 0.15s;
}`);
    console.log('✓ Updated .analyzer-split-grip to compact height');
}

// 4. Ensure body.visualizer-hidden completely hides visualizer
if (css.includes('body.visualizer-hidden #stickyAnalyzer {')) {
    css = css.replace(/body\.visualizer-hidden #stickyAnalyzer\s*\{[^}]*\}/, `body.visualizer-hidden #stickyAnalyzer {
    display: none !important;
    transform: translateY(-104%);
    opacity: 0;
    pointer-events: none;
    box-shadow: none;
}`);
    console.log('✓ Enforced complete hidden state for body.visualizer-hidden #stickyAnalyzer');
}

// 5. Append CSS for Hearth Button without icon, Settings Navigation tiles, and Both Wizards
const additionalCss = `
/* =========================================================================
   HEARTH BUTTON CLEAN TYPOGRAPHY (WITHOUT ICON)
   ========================================================================= */
.hearth-circle-btn {
    padding: 24px 20px;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
}

.hearth-label {
    font-size: 19px !important;
    font-weight: 800 !important;
    letter-spacing: -0.3px;
    margin-bottom: 5px !important;
    color: #ffffff;
    line-height: 1.2;
}

.hearth-sublabel {
    font-size: 12.5px !important;
    color: rgba(226, 232, 240, 0.8) !important;
    font-weight: 500 !important;
    line-height: 1.3;
    max-width: 170px;
}

/* =========================================================================
   SETTINGS NAVIGATION TILES (CREATE MIX & AUDIO LAB)
   ========================================================================= */
.settings-nav-card {
    border-color: rgba(0, 240, 255, 0.2) !important;
    background: linear-gradient(145deg, rgba(15, 23, 42, 0.85) 0%, rgba(10, 18, 35, 0.95) 100%) !important;
}

.settings-group-badge {
    display: inline-block;
    font-size: 9.5px;
    font-weight: 800;
    letter-spacing: 0.6px;
    text-transform: uppercase;
    color: var(--primary-cyan);
    background: rgba(0, 240, 255, 0.12);
    border: 1px solid rgba(0, 240, 255, 0.25);
    padding: 2px 7px;
    border-radius: 999px;
    margin-bottom: 2px;
}

.settings-nav-btn-stack {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 10px;
}

.settings-nav-tile {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 14px;
    background: rgba(30, 41, 59, 0.55);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 12px;
    color: #fff;
    cursor: pointer;
    text-align: left;
    transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    width: 100%;
}

.settings-nav-tile:hover,
.settings-nav-tile:active {
    background: rgba(0, 240, 255, 0.12);
    border-color: rgba(0, 240, 255, 0.35);
    transform: translateY(-1px);
}

.nav-tile-icon {
    font-size: 22px;
    flex: none;
    line-height: 1;
}

.nav-tile-text {
    flex: 1;
    min-width: 0;
}

.nav-tile-text strong {
    display: block;
    font-size: 13.5px;
    font-weight: 700;
    color: #f8fafc;
    margin-bottom: 2px;
}

.nav-tile-text span {
    display: block;
    font-size: 11.5px;
    color: var(--text-muted);
    line-height: 1.3;
}

.nav-tile-arrow {
    font-size: 16px;
    color: var(--primary-cyan);
    font-weight: 700;
    flex: none;
}

/* =========================================================================
   DUAL WIZARD SELECTOR CARDS (IN FIND MY SOUND VIEW)
   ========================================================================= */
.wizard-selector-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin: 14px 0 16px 0;
}

@media (max-width: 600px) {
    .wizard-selector-grid {
        grid-template-columns: 1fr;
        gap: 10px;
    }
}

.wizard-selector-card {
    background: rgba(15, 23, 42, 0.7);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 14px;
    padding: 14px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    transition: border-color 0.2s, background 0.2s;
}

.wizard-quick-card {
    border-color: rgba(245, 158, 11, 0.25);
    background: linear-gradient(160deg, rgba(245, 158, 11, 0.08) 0%, rgba(15, 23, 42, 0.8) 100%);
}

.wizard-detailed-card {
    border-color: rgba(0, 240, 255, 0.25);
    background: linear-gradient(160deg, rgba(0, 240, 255, 0.08) 0%, rgba(15, 23, 42, 0.8) 100%);
}

.wizard-card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
}

.wizard-mode-badge {
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 0.5px;
    padding: 2px 7px;
    border-radius: 999px;
}

.badge-quick {
    background: rgba(245, 158, 11, 0.2);
    color: #f59e0b;
    border: 1px solid rgba(245, 158, 11, 0.35);
}

.badge-detailed {
    background: rgba(0, 240, 255, 0.2);
    color: var(--primary-cyan);
    border: 1px solid rgba(0, 240, 255, 0.35);
}

.wizard-est-time {
    font-size: 10.5px;
    font-weight: 700;
    color: var(--text-muted);
}

.wizard-card-title {
    font-size: 14px;
    font-weight: 800;
    color: #ffffff;
    margin-bottom: 4px;
}

.wizard-card-desc {
    font-size: 11.5px;
    color: var(--text-muted);
    line-height: 1.35;
    margin-bottom: 12px;
    flex: 1;
}

.wizard-launch-btn {
    width: 100%;
    padding: 8px 12px;
    border-radius: 10px;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    border: none;
    transition: transform 0.15s, opacity 0.15s;
    touch-action: manipulation;
}

.wizard-launch-btn:active {
    transform: scale(0.97);
}

.btn-quick-launch {
    background: #f59e0b;
    color: #0b0f19;
}

.btn-detailed-launch {
    background: var(--primary-cyan);
    color: #02060d;
}

/* =========================================================================
   30-SECOND QUICK MATCH WIZARD MODAL STYLES
   ========================================================================= */
.quick-wizard-card {
    max-width: 480px;
    background: #0f172a;
    border: 1px solid rgba(245, 158, 11, 0.3);
    border-radius: 20px;
    box-shadow: 0 16px 48px rgba(0, 0, 0, 0.8), 0 0 25px rgba(245, 158, 11, 0.15);
}

.quick-wizard-body {
    padding: 16px 20px 22px 20px;
}

.quick-step-label {
    display: block;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.8px;
    color: #f59e0b;
    margin-bottom: 6px;
}

.quick-range-grid {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.quick-range-card {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 14px;
    background: rgba(30, 41, 59, 0.6);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 12px;
    color: #fff;
    cursor: pointer;
    text-align: left;
    transition: all 0.2s;
}

.quick-range-card.active {
    background: rgba(245, 158, 11, 0.15);
    border-color: #f59e0b;
    box-shadow: 0 0 12px rgba(245, 158, 11, 0.2);
}

.quick-range-icon {
    font-size: 20px;
    flex: none;
}

.quick-range-text strong {
    display: block;
    font-size: 13px;
    font-weight: 700;
    color: #f8fafc;
}

.quick-range-text span {
    font-size: 11px;
    color: var(--text-muted);
}

.quick-dial-box {
    background: rgba(15, 23, 42, 0.85);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 14px;
    padding: 14px;
    text-align: center;
}

.quick-freq-indicator {
    margin-bottom: 10px;
}

#quickFreqNumber {
    font-size: 32px;
    font-weight: 800;
    font-family: Consolas, monospace;
    color: #f59e0b;
    letter-spacing: -0.5px;
}

.quick-freq-unit {
    font-size: 14px;
    color: var(--text-muted);
    font-weight: 700;
    margin-left: 4px;
}

.quick-slider {
    width: 100%;
    -webkit-appearance: none;
    appearance: none;
    height: 8px;
    border-radius: 4px;
    background: #334155;
    outline: none;
    margin: 8px 0;
}

.quick-slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: #f59e0b;
    cursor: pointer;
    box-shadow: 0 0 10px rgba(245, 158, 11, 0.5);
}

.quick-slider-ticks {
    display: flex;
    justify-content: space-between;
    font-size: 10.5px;
    color: var(--text-muted);
    font-weight: 600;
}

.quick-audition-btn {
    background: rgba(245, 158, 11, 0.18);
    border: 1px solid rgba(245, 158, 11, 0.4);
    color: #f59e0b;
    font-size: 11px;
    font-weight: 700;
    padding: 4px 10px;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.15s;
}

.quick-audition-btn.is-playing {
    background: #f59e0b;
    color: #0b0f19;
}

.quick-reassurance-note {
    background: rgba(16, 185, 129, 0.12);
    border: 1px solid rgba(16, 185, 129, 0.25);
    border-radius: 10px;
    padding: 8px 12px;
    font-size: 11px;
    color: #34d399;
    line-height: 1.35;
    margin-top: 14px;
    text-align: center;
}

.quick-wizard-actions {
    margin-top: 16px;
}

.quick-apply-btn {
    background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%) !important;
    color: #0b0f19 !important;
    font-weight: 800 !important;
    width: 100%;
}

/* =========================================================================
   DETAILED PSYCHOACOUSTIC FORCED-CHOICE 2AFC WIZARD MODAL
   ========================================================================= */
.detailed-wizard-card {
    max-width: 520px;
    background: #0b1120;
    border: 1px solid rgba(0, 240, 255, 0.35);
    border-radius: 22px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.85), 0 0 35px rgba(0, 240, 255, 0.15);
}

.detailed-progress-wrap {
    padding: 0 20px;
    margin-bottom: 12px;
}

.detailed-progress-bar {
    width: 100%;
    height: 5px;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 3px;
    overflow: hidden;
}

.detailed-progress-fill {
    height: 100%;
    background: linear-gradient(90deg, var(--primary-cyan) 0%, #10b981 100%);
    transition: width 0.3s ease;
}

.detailed-progress-meta {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 10.5px;
    color: var(--text-muted);
    font-weight: 700;
    margin-top: 5px;
}

.detailed-confidence-pill {
    background: rgba(0, 240, 255, 0.12);
    color: var(--primary-cyan);
    padding: 2px 7px;
    border-radius: 999px;
    border: 1px solid rgba(0, 240, 255, 0.25);
}

.detailed-wizard-body {
    padding: 0 20px 22px 20px;
}

.detailed-reassurance-banner {
    display: flex;
    align-items: center;
    gap: 8px;
    background: rgba(30, 41, 59, 0.6);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 10px;
    padding: 8px 12px;
    font-size: 11px;
    color: #94a3b8;
    line-height: 1.35;
    margin-bottom: 14px;
}

.reassurance-icon {
    font-size: 15px;
    flex: none;
}

/* Sound Sequence Visualizer */
.detailed-ab-player {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 6px;
}

.ab-sequence-card {
    flex: 1;
    background: rgba(15, 23, 42, 0.85);
    border: 2px solid rgba(255, 255, 255, 0.12);
    border-radius: 14px;
    padding: 12px 10px;
    text-align: center;
    transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.ab-sequence-card.active-tone {
    border-color: var(--primary-cyan);
    background: rgba(0, 240, 255, 0.15);
    box-shadow: 0 0 20px rgba(0, 240, 255, 0.35);
    transform: scale(1.02);
}

.ab-seq-badge {
    display: inline-block;
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 0.5px;
    color: #fff;
    margin-bottom: 4px;
}

.ab-seq-soundwave {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 3px;
    height: 20px;
    margin: 4px 0;
}

.ab-seq-soundwave span {
    width: 3px;
    height: 6px;
    background: #64748b;
    border-radius: 2px;
    transition: height 0.15s;
}

.ab-sequence-card.active-tone .ab-seq-soundwave span {
    background: var(--primary-cyan);
    animation: wavePulse 0.4s infinite alternate;
}

.ab-sequence-card.active-tone .ab-seq-soundwave span:nth-child(2) { animation-delay: 0.1s; }
.ab-sequence-card.active-tone .ab-seq-soundwave span:nth-child(3) { animation-delay: 0.2s; }
.ab-sequence-card.active-tone .ab-seq-soundwave span:nth-child(4) { animation-delay: 0.3s; }

@keyframes wavePulse {
    from { height: 6px; }
    to { height: 18px; }
}

.ab-seq-status {
    font-size: 10px;
    color: var(--text-muted);
    font-weight: 600;
}

.ab-sequence-gap {
    flex: none;
    font-size: 9.5px;
    font-weight: 700;
    color: #64748b;
    text-align: center;
    padding: 0 4px;
}

.detailed-replay-btn {
    background: rgba(0, 240, 255, 0.12);
    border: 1px solid rgba(0, 240, 255, 0.35);
    color: var(--primary-cyan);
    font-size: 12px;
    font-weight: 700;
    padding: 7px 16px;
    border-radius: 10px;
    cursor: pointer;
    transition: all 0.15s;
}

.detailed-replay-btn:hover {
    background: rgba(0, 240, 255, 0.2);
}

.detailed-decision-title {
    font-size: 13.5px;
    font-weight: 800;
    color: #ffffff;
    text-align: center;
    margin-bottom: 10px;
}

/* 5 Large Accessible Decision Buttons */
.detailed-choice-grid {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.detailed-choice-btn {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    padding: 11px 16px;
    min-height: 48px;
    background: rgba(30, 41, 59, 0.65);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    color: #fff;
    cursor: pointer;
    text-align: left;
    transition: all 0.15s cubic-bezier(0.16, 1, 0.3, 1);
    touch-action: manipulation;
}

.detailed-choice-btn strong {
    font-size: 13.5px;
    font-weight: 700;
    color: #f8fafc;
    margin-bottom: 2px;
}

.detailed-choice-btn span {
    font-size: 11px;
    color: var(--text-muted);
}

.detailed-choice-btn:active {
    transform: scale(0.98);
}

.btn-choice-a:hover {
    border-color: var(--primary-cyan);
    background: rgba(0, 240, 255, 0.15);
}

.btn-choice-b:hover {
    border-color: #3b82f6;
    background: rgba(59, 130, 246, 0.15);
}

.btn-choice-same:hover {
    border-color: #10b981;
    background: rgba(16, 185, 129, 0.15);
}

/* Results Screen Styling */
.detailed-results-card {
    background: rgba(15, 23, 42, 0.85);
    border: 1px solid rgba(0, 240, 255, 0.25);
    border-radius: 16px;
    padding: 18px;
    text-align: center;
}

.results-badge {
    display: inline-block;
    font-size: 9.5px;
    font-weight: 800;
    letter-spacing: 0.8px;
    color: #10b981;
    background: rgba(16, 185, 129, 0.12);
    border: 1px solid rgba(16, 185, 129, 0.25);
    padding: 2px 9px;
    border-radius: 999px;
    margin-bottom: 8px;
}

.results-primary-freq {
    font-size: 34px;
    font-weight: 800;
    font-family: Consolas, monospace;
    color: var(--primary-cyan);
    margin: 0;
    letter-spacing: -0.5px;
}

.results-range-text {
    display: block;
    font-size: 12px;
    color: var(--text-muted);
    font-weight: 600;
    margin: 4px 0 14px 0;
}

.results-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-bottom: 14px;
    text-align: left;
}

.result-tile {
    background: rgba(30, 41, 59, 0.6);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 10px;
    padding: 8px 10px;
}

.result-tile-label {
    display: block;
    font-size: 10px;
    font-weight: 700;
    color: var(--text-muted);
    margin-bottom: 2px;
}

.result-tile-val {
    display: block;
    font-size: 12px;
    font-weight: 800;
    color: #f8fafc;
}

.results-audition-row {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 10px;
    margin-bottom: 12px;
}

.results-slider-box {
    background: rgba(2, 6, 23, 0.5);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 10px;
    padding: 10px;
    text-align: left;
}
`;

css += '\n' + additionalCss;
fs.writeFileSync('style.css', css, 'utf8');
console.log('=== Saved style.css successfully ===');
