const fs = require('fs');

let css = fs.readFileSync('style.css', 'utf8');

const newCSS = `

/* =========================================================================
   APPROVED ARCHITECTURE: iOS TAB BAR & GUIDED MATCHING SYSTEM
   ========================================================================= */

/* Mobile breathing room for fixed bottom navigation */
.app-view {
    padding-bottom: calc(76px + max(12px, env(safe-area-inset-bottom))) !important;
}

/* iOS Bottom Tab Bar */
.ios-tab-bar {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    height: calc(56px + max(8px, env(safe-area-inset-bottom)));
    padding: 6px 12px max(8px, env(safe-area-inset-bottom)) 12px;
    background: rgba(4, 9, 20, 0.94);
    backdrop-filter: blur(24px);
    -webkit-backdrop-filter: blur(24px);
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    box-shadow: 0 -4px 24px rgba(0, 0, 0, 0.65);
    display: flex;
    justify-content: space-around;
    align-items: center;
    z-index: 995;
    transition: transform 0.3s ease, opacity 0.3s ease;
    user-select: none;
    -webkit-user-select: none;
}

.tab-bar-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    background: transparent;
    border: none;
    color: var(--text-muted, #94a3b8);
    cursor: pointer;
    padding: 4px 0;
    border-radius: 8px;
    transition: color 0.2s ease, transform 0.15s ease;
    min-height: 44px;
    touch-action: manipulation;
}

.tab-bar-item:active {
    transform: scale(0.94);
}

.tab-bar-item.active {
    color: var(--accent-cyan, #00f0ff);
}

.tab-bar-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    transition: transform 0.2s ease;
}

.tab-bar-item.active .tab-bar-icon {
    transform: translateY(-1px);
    filter: drop-shadow(0 0 6px rgba(0, 240, 255, 0.45));
}

.tab-bar-label {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.2px;
    line-height: 1;
}

/* Guided Matching Wizard Styling */
.guided-matching-card {
    max-width: 580px;
    width: 95%;
}

.guided-instruction {
    font-size: 14px;
    color: var(--text-secondary, #cbd5e1);
    margin-bottom: 16px;
    text-align: center;
}

.guided-texture-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 10px;
    margin-bottom: 20px;
}

.guided-texture-card {
    background: rgba(15, 23, 42, 0.7);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: var(--radius-md, 12px);
    padding: 14px;
    display: flex;
    align-items: center;
    gap: 12px;
    text-align: left;
    cursor: pointer;
    transition: all 0.2s ease;
    color: var(--text-primary, #fff);
    min-height: 64px;
}

.guided-texture-card:hover {
    background: rgba(30, 41, 59, 0.85);
    border-color: rgba(0, 240, 255, 0.35);
}

.guided-texture-card.active {
    background: linear-gradient(135deg, rgba(0, 240, 255, 0.12) 0%, rgba(99, 102, 241, 0.1) 100%);
    border-color: var(--accent-cyan, #00f0ff);
    box-shadow: 0 0 16px rgba(0, 240, 255, 0.2);
}

.texture-emoji {
    font-size: 26px;
    flex-shrink: 0;
}

.texture-info {
    flex: 1;
    min-width: 0;
}

.texture-info strong {
    display: block;
    font-size: 14px;
    color: #fff;
    margin-bottom: 2px;
}

.texture-info span {
    display: block;
    font-size: 11px;
    color: var(--text-muted, #94a3b8);
    line-height: 1.3;
}

.texture-preview-pill {
    font-size: 10px;
    font-weight: 700;
    padding: 4px 8px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.08);
    color: var(--accent-cyan, #00f0ff);
    border: 1px solid rgba(0, 240, 255, 0.25);
    white-space: nowrap;
}

.texture-preview-pill.playing {
    background: var(--accent-cyan, #00f0ff);
    color: #000;
}

/* Stage 2 A/B Cards */
.guided-ab-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
}

.guided-step-counter {
    font-size: 11px;
    font-weight: 700;
    color: var(--accent-cyan, #00f0ff);
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.guided-safe-vol-tag {
    font-size: 11px;
    color: var(--text-muted, #94a3b8);
}

.guided-ab-cards {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;
}

.guided-ab-card {
    flex: 1;
    background: rgba(15, 23, 42, 0.85);
    border: 2px solid rgba(255, 255, 255, 0.12);
    border-radius: var(--radius-md, 12px);
    padding: 24px 14px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    cursor: pointer;
    transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    color: #fff;
    min-height: 110px;
}

.guided-ab-card:hover {
    border-color: rgba(0, 240, 255, 0.4);
    background: rgba(30, 41, 59, 0.95);
}

.guided-ab-card.playing {
    border-color: var(--accent-cyan, #00f0ff);
    background: linear-gradient(145deg, rgba(0, 240, 255, 0.18) 0%, rgba(15, 23, 42, 0.95) 100%);
    box-shadow: 0 0 20px rgba(0, 240, 255, 0.35);
    transform: scale(1.02);
}

.ab-letter {
    font-size: 32px;
    font-weight: 800;
    color: var(--accent-cyan, #00f0ff);
    line-height: 1;
}

.ab-play-status {
    font-size: 11px;
    font-weight: 600;
    color: var(--text-secondary, #cbd5e1);
    text-align: center;
}

.ab-divider {
    font-size: 14px;
    font-weight: 700;
    color: var(--text-muted, #64748b);
    text-transform: uppercase;
}

.guided-ab-choices {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 16px;
}

.ab-choice-btn {
    background: rgba(30, 41, 59, 0.7);
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: 10px;
    color: #fff;
    padding: 12px 16px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    min-height: 44px;
}

.ab-choice-btn:hover {
    background: rgba(51, 65, 85, 0.9);
    border-color: var(--accent-cyan, #00f0ff);
}

.ab-choice-close {
    background: transparent;
    border-color: rgba(255, 255, 255, 0.08);
    color: var(--text-muted, #94a3b8);
    font-size: 12px;
}

/* Stage 3 Nudge Controls */
.guided-tuned-box {
    background: rgba(15, 23, 42, 0.85);
    border: 1px solid rgba(0, 240, 255, 0.3);
    border-radius: 12px;
    padding: 16px;
    margin-bottom: 18px;
}

.tuned-box-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
}

.tuned-box-title {
    font-size: 12px;
    font-weight: 700;
    color: var(--accent-cyan, #00f0ff);
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.tuned-play-pill {
    background: var(--accent-cyan, #00f0ff);
    color: #000;
    border: none;
    border-radius: 12px;
    padding: 4px 12px;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
}

.tuned-nudge-controls {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
}

.nudge-btn {
    background: rgba(30, 41, 59, 0.8);
    border: 1px solid rgba(255, 255, 255, 0.15);
    color: #fff;
    border-radius: 8px;
    padding: 8px 14px;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    min-height: 44px;
}

.nudge-btn:active {
    background: var(--accent-cyan, #00f0ff);
    color: #000;
}

.tuned-freq-display {
    font-size: 24px;
    font-weight: 800;
    color: #fff;
    min-width: 120px;
    text-align: center;
    font-variant-numeric: tabular-nums;
}

.guided-layer-section {
    margin-bottom: 20px;
}

.layer-section-title {
    font-size: 13px;
    font-weight: 600;
    color: var(--text-secondary, #cbd5e1);
    margin-bottom: 10px;
    text-align: center;
}

.layer-choice-chips {
    display: flex;
    gap: 8px;
    justify-content: center;
    flex-wrap: wrap;
}

.layer-chip {
    background: rgba(15, 23, 42, 0.7);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 20px;
    padding: 8px 14px;
    font-size: 12px;
    font-weight: 600;
    color: var(--text-secondary, #cbd5e1);
    cursor: pointer;
    transition: all 0.2s ease;
    min-height: 38px;
}

.layer-chip.active {
    background: linear-gradient(135deg, rgba(0, 240, 255, 0.2) 0%, rgba(99, 102, 241, 0.2) 100%);
    border-color: var(--accent-cyan, #00f0ff);
    color: #fff;
}

/* Stage 4 Synthesis */
.guided-synthesis-card {
    background: linear-gradient(145deg, rgba(15, 23, 42, 0.95) 0%, rgba(6, 12, 22, 0.98) 100%);
    border: 1px solid rgba(0, 240, 255, 0.3);
    border-radius: 14px;
    padding: 20px;
    text-align: center;
    margin-bottom: 20px;
}

.synthesis-badge {
    font-size: 10px;
    font-weight: 800;
    color: var(--accent-cyan, #00f0ff);
    letter-spacing: 0.8px;
    margin-bottom: 12px;
}

.synthesis-score-circle {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 90px;
    height: 90px;
    border-radius: 50%;
    border: 3px solid var(--accent-cyan, #00f0ff);
    background: rgba(0, 240, 255, 0.08);
    box-shadow: 0 0 20px rgba(0, 240, 255, 0.25);
    margin-bottom: 16px;
}

.synthesis-score-num {
    font-size: 26px;
    font-weight: 800;
    color: #fff;
    line-height: 1;
}

.synthesis-score-label {
    font-size: 9px;
    font-weight: 700;
    color: var(--accent-cyan, #00f0ff);
    text-transform: uppercase;
    margin-top: 2px;
}

.synthesis-details-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    text-align: left;
    background: rgba(255, 255, 255, 0.03);
    border-radius: 8px;
    padding: 12px 14px;
}

.synthesis-detail-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 13px;
}

.synthesis-lbl {
    color: var(--text-muted, #94a3b8);
}

.synthesis-val {
    color: #fff;
    font-weight: 600;
}

.text-success {
    color: #10b981 !important;
}

.guided-synthesis-actions {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.cta-glow {
    box-shadow: 0 0 20px rgba(0, 240, 255, 0.4);
}

.guided-stage-nav-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    margin-top: 14px;
}

.guided-confidence-text {
    font-size: 11px;
    color: var(--text-muted, #94a3b8);
}

/* Onboarding Flow Styles */
.onboarding-card {
    max-width: 520px;
    width: 95%;
}

.onboarding-step {
    text-align: center;
    padding: 10px 0;
}

.onboarding-icon-wrap {
    font-size: 48px;
    line-height: 1;
    margin-bottom: 14px;
}

.wave-pulse {
    animation: wavePulseAnim 2s infinite ease-in-out;
}

@keyframes wavePulseAnim {
    0%, 100% { transform: scale(1); filter: drop-shadow(0 0 0 rgba(0, 240, 255, 0)); }
    50% { transform: scale(1.08); filter: drop-shadow(0 0 12px rgba(0, 240, 255, 0.45)); }
}

.onboarding-step-heading {
    font-size: 18px;
    font-weight: 700;
    color: #fff;
    margin-bottom: 8px;
}

.onboarding-step-text {
    font-size: 13px;
    color: var(--text-secondary, #cbd5e1);
    line-height: 1.5;
    margin-bottom: 18px;
}

.onboarding-safety-box {
    display: flex;
    align-items: center;
    gap: 10px;
    background: rgba(16, 185, 129, 0.1);
    border: 1px solid rgba(16, 185, 129, 0.25);
    border-radius: 10px;
    padding: 12px;
    font-size: 12px;
    color: #a7f3d0;
    text-align: left;
    margin-bottom: 20px;
}

.onboarding-audio-controls {
    background: rgba(15, 23, 42, 0.85);
    border: 1px solid rgba(0, 240, 255, 0.25);
    border-radius: 12px;
    padding: 16px;
    margin-bottom: 12px;
}

.onboarding-audio-options {
    display: flex;
    justify-content: center;
    gap: 8px;
    margin-top: 12px;
}

.onboarding-audio-pill {
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 16px;
    padding: 6px 12px;
    font-size: 11px;
    font-weight: 600;
    color: var(--text-secondary, #cbd5e1);
    cursor: pointer;
    min-height: 34px;
}

.onboarding-audio-pill.active {
    background: var(--accent-cyan, #00f0ff);
    color: #000;
    border-color: var(--accent-cyan, #00f0ff);
}

.onboarding-goals-grid {
    display: flex;
    flex-direction: column;
    gap: 10px;
    text-align: left;
}

.onboarding-goal-card {
    display: flex;
    align-items: center;
    gap: 14px;
    background: rgba(15, 23, 42, 0.7);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    padding: 14px 16px;
    color: #fff;
    cursor: pointer;
    transition: all 0.2s ease;
    min-height: 58px;
}

.onboarding-goal-card:hover {
    background: rgba(30, 41, 59, 0.85);
    border-color: var(--accent-cyan, #00f0ff);
}

.onboarding-goal-card strong {
    display: block;
    font-size: 14px;
    margin-bottom: 2px;
}

.onboarding-goal-card span {
    font-size: 11px;
    color: var(--text-muted, #94a3b8);
}

.goal-icon {
    font-size: 24px;
    flex-shrink: 0;
}
`;

if (!css.includes('class="ios-tab-bar"') && !css.includes('.ios-tab-bar')) {
    css += newCSS;
    fs.writeFileSync('style.css', css, 'utf8');
    console.log('style.css updated successfully!');
} else {
    console.log('style.css already contains ios-tab-bar rules.');
}
