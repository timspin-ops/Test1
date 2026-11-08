const fs = require('fs');

let css = fs.readFileSync('style.css', 'utf8');

const additionalStyles = `

/* ==========================================================================
   ACUTONE DEFINITIVE FIXES: MODULE ALIGNMENT, ADVANCED SETTINGS & VISUALIZER
   ========================================================================== */

/* 1. Header Visualizer Toggle & Quick Collapse Button */
.header-visualizer-btn,
#btnHeaderToggleVisualizer {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    background: rgba(0, 240, 255, 0.08);
    border: 1px solid rgba(0, 240, 255, 0.3);
    color: var(--primary-cyan, #00f0ff);
    font-size: 11px;
    font-weight: 700;
    padding: 5px 10px;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s ease;
    touch-action: manipulation;
}

#btnHeaderToggleVisualizer:hover {
    background: rgba(0, 240, 255, 0.2);
    color: #ffffff;
    border-color: #00f0ff;
}

#btnQuickCollapseVisualizer {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    background: rgba(239, 68, 68, 0.15);
    border: 1px solid rgba(239, 68, 68, 0.35);
    color: #fca5a5;
    font-size: 10.5px;
    font-weight: 700;
    padding: 3px 8px;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.15s ease;
}

#btnQuickCollapseVisualizer:hover {
    background: rgba(239, 68, 68, 0.3);
    color: #ffffff;
    border-color: #ef4444;
}

/* 2. Hide Confidence Score in Detailed 2AFC Match */
#detailedConfidenceIndicator {
    display: none !important;
}

/* 3. Studio 3-Module Pixel-Perfect Mathematical Alignment (Image 3) */
.suite-modules-interactive-grid {
    display: grid !important;
    grid-template-columns: repeat(3, 1fr) !important;
    gap: 12px !important;
    margin-bottom: 16px !important;
    align-items: stretch !important;
}

.suite-module-column {
    display: flex !important;
    flex-direction: column !important;
    height: 100% !important;
    min-width: 0 !important;
    gap: 8px !important;
    justify-content: flex-start !important;
}

.suite-module-card-btn {
    flex: 1 1 0% !important;
    width: 100% !important;
    min-height: 175px !important;
    height: 100% !important;
    display: flex !important;
    flex-direction: column !important;
    align-items: center !important;
    justify-content: flex-start !important;
    text-align: center !important;
    box-sizing: border-box !important;
}

.suite-card-top-row {
    width: 100% !important;
    display: flex !important;
    justify-content: space-between !important;
    align-items: center !important;
    margin-bottom: 6px !important;
}

.suite-card-icon-frame {
    width: 100% !important;
    aspect-ratio: 16 / 10 !important;
    max-height: 80px !important;
    margin-bottom: 6px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
}

.suite-card-title {
    font-size: 13px !important;
    font-weight: 700 !important;
    line-height: 1.25 !important;
    min-height: 2.85em !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    text-align: center !important;
    margin-bottom: 4px !important;
}

.suite-card-desc {
    font-size: 10.5px !important;
    line-height: 1.35 !important;
    min-height: 2.7em !important;
    margin: 2px 0 6px !important;
    display: -webkit-box !important;
    -webkit-line-clamp: 2 !important;
    -webkit-box-orient: vertical !important;
    overflow: hidden !important;
    text-align: center !important;
}

.suite-card-hint {
    font-size: 11px !important;
    margin-top: auto !important;
    padding-top: 4px !important;
}

.suite-module-controls {
    flex: 0 0 auto !important;
    min-height: 122px !important;
    display: flex !important;
    flex-direction: column !important;
    justify-content: space-between !important;
    gap: 6px !important;
    padding: 10px 10px !important;
    background: rgba(4, 9, 20, 0.65) !important;
    border: 1px solid rgba(255, 255, 255, 0.08) !important;
    border-radius: 12px !important;
    box-sizing: border-box !important;
}

.suite-tune-btn {
    height: 38px !important;
    min-height: 38px !important;
    margin-top: 0 !important;
    margin-bottom: 0 !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
}

.suite-volume-row {
    height: 28px !important;
    display: flex !important;
    align-items: center !important;
    gap: 6px !important;
    margin: 0 !important;
}

.module-output-meter-row {
    height: 22px !important;
    display: flex !important;
    align-items: center !important;
    gap: 6px !important;
    margin: 0 !important;
}

@media (max-width: 580px) {
    .suite-modules-interactive-grid {
        gap: 6px !important;
    }
    .suite-module-card-btn {
        min-height: 155px !important;
        padding: 8px 5px 6px !important;
    }
    .suite-card-icon-frame {
        max-height: 54px !important;
    }
    .suite-card-title {
        font-size: 11px !important;
        min-height: 2.8em !important;
    }
    .suite-card-desc {
        font-size: 9px !important;
        min-height: 2.5em !important;
    }
    .suite-module-controls {
        min-height: 108px !important;
        padding: 6px 4px !important;
    }
    .suite-tune-btn {
        height: 34px !important;
        min-height: 34px !important;
        font-size: 9.5px !important;
    }
}

/* 4. Advanced Settings: Clear Discernable Cards & Left-Justified 1-Row Headers (Image 1) */
.cr-control-cell,
.advanced-drawer-body .deck-control-group,
.sound-advanced-grid > div,
.soundscape-effects-box .effects-grid > label {
    background: rgba(15, 23, 42, 0.75) !important;
    border: 1px solid rgba(255, 255, 255, 0.12) !important;
    border-radius: 12px !important;
    padding: 12px 14px !important;
    margin-bottom: 10px !important;
    display: flex !important;
    flex-direction: column !important;
    gap: 8px !important;
    text-align: left !important;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3) !important;
    transition: border-color 0.2s ease, box-shadow 0.2s ease !important;
}

.cr-control-cell:hover,
.advanced-drawer-body .deck-control-group:hover,
.sound-advanced-grid > div:hover {
    border-color: rgba(0, 240, 255, 0.4) !important;
    box-shadow: 0 4px 16px rgba(0, 240, 255, 0.12) !important;
}

/* Strictly 1-Row Left-Justified Title with (i) on the Same Row */
.cr-control-cell label,
.cr-control-cell .attribute-label,
.advanced-drawer-body .deck-control-group label,
.advanced-drawer-body .deck-control-group .attribute-label,
.sound-advanced-grid label {
    display: flex !important;
    flex-direction: row !important;
    align-items: center !important;
    justify-content: flex-start !important;
    text-align: left !important;
    gap: 8px !important;
    width: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
    font-size: 13px !important;
    font-weight: 600 !important;
    color: #f1f5f9 !important;
    white-space: nowrap !important;
}

.cr-control-cell label span,
.cr-control-cell .attribute-label span,
.advanced-drawer-body .deck-control-group label span {
    text-align: left !important;
    flex: 0 1 auto !important;
}

.setting-info-btn {
    display: inline-flex !important;
    flex-shrink: 0 !important;
    margin: 0 !important;
    vertical-align: middle !important;
}

.cr-dropdown-select,
.advanced-drawer-body select,
.sound-advanced-grid select {
    width: 100% !important;
    margin-top: 2px !important;
}
`;

css += additionalStyles;
fs.writeFileSync('style.css', css, 'utf8');
console.log('Appended refined styles to style.css successfully');
