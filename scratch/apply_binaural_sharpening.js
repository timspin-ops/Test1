const fs = require('fs');

const appJsPath = 'js/app.js';
let appJs = fs.readFileSync(appJsPath, 'utf8');

// 1. Add selectedBinauralPointIndex declaration and updateBinauralDeletePointBtn
const anchor1 = 'let hoverBinauralLineBeat = -1;';
const rep1 = `let hoverBinauralLineBeat = -1;
let selectedBinauralPointIndex = -1;

function updateBinauralDeletePointBtn() {
    const btn = document.getElementById('binauralDeleteWaypointBtn');
    if (!btn) return;
    if (selectedBinauralPointIndex > 0 && selectedBinauralPointIndex < binauralWaypoints.length - 1) {
        btn.style.display = 'inline-flex';
        btn.textContent = '× Delete Point ' + (selectedBinauralPointIndex + 1);
        btn.title = 'Remove selected waypoint (' + binauralWaypoints[selectedBinauralPointIndex].beat.toFixed(1) + ' Hz)';
    } else {
        btn.style.display = 'none';
    }
}`;

if (!appJs.includes('selectedBinauralPointIndex')) {
    if (!appJs.includes(anchor1)) {
        throw new Error('anchor1 not found: ' + anchor1);
    }
    appJs = appJs.replace(anchor1, rep1);
}

// 2. Replace drawBinauralCurveGraph through redrawAllBinauralCanvases
const startTarget = 'function drawBinauralCurveGraph() {';
const endTarget = '// ==========================================================================\n// Custom Binaural Journey Workshop';

const startIdx = appJs.indexOf(startTarget);
const endIdx = appJs.indexOf(endTarget);

if (startIdx === -1 || endIdx === -1) {
    throw new Error('Start or End target not found: start=' + startIdx + ', end=' + endIdx);
}

const newImplementation = `function drawBinauralCurveGraph() {
    const canvas = document.getElementById('binauralCurveCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // High-DPI (Retina) scaling for crystal-sharp rendering
    const dpr = Math.max(window.devicePixelRatio || 1, 1);
    const rect = canvas.getBoundingClientRect();
    const cssWidth = (rect && rect.width > 50) ? Math.round(rect.width) : (canvas.clientWidth || 560);
    const cssHeight = 135;

    const physicalWidth = Math.round(cssWidth * dpr);
    const physicalHeight = Math.round(cssHeight * dpr);

    if (canvas.width !== physicalWidth || canvas.height !== physicalHeight) {
        canvas.width = physicalWidth;
        canvas.height = physicalHeight;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    const width = cssWidth;
    const height = cssHeight;

    const { program, duration, curveType, baseCarrier, startBeat, endBeat, progName } = getBinauralProgramParams();

    const startLbl = document.getElementById('binauralGraphStartLabel');
    const endLbl = document.getElementById('binauralGraphEndLabel');
    const progBadge = document.getElementById('binauralGraphProgramBadge');
    const stepsBadge = document.getElementById('binauralGraphStepsBadge');
    const midTime = document.getElementById('binauralGraphMidTime');
    const endTime = document.getElementById('binauralGraphEndTime');

    if (startLbl) startLbl.textContent = \`\${startBeat.toFixed(1)} Hz\`;
    if (endLbl) endLbl.textContent = \`\${endBeat.toFixed(1)} Hz\`;
    if (progBadge) progBadge.textContent = progName;
    if (stepsBadge) {
        const numSteps = Math.max(1, binauralWaypoints.length - 1);
        stepsBadge.textContent = \`\${binauralWaypoints.length} Points · \${numSteps} Step\${numSteps === 1 ? '' : 's'}\`;
    }
    if (midTime) midTime.textContent = program === 'steady' ? 'Constant' : \`\${Math.round(duration / 2)} min\`;
    if (endTime) endTime.textContent = \`\${duration} min\`;

    const routingLabel = document.getElementById('binauralRoutingLabel');
    const beatReadout = document.getElementById('binauralBeatReadout');
    if (routingLabel) {
        const numSteps = Math.max(1, binauralWaypoints.length - 1);
        routingLabel.textContent = program === 'steady'
            ? \`LEFT \${baseCarrier} Hz | RIGHT \${Math.round(baseCarrier + endBeat)} Hz (Steady)\`
            : \`LEFT \${baseCarrier} Hz | RIGHT \${Math.round(baseCarrier + startBeat)} → \${Math.round(baseCarrier + endBeat)} Hz (\${numSteps} Steps · \${curveType === 'relaxed' ? 'S-Curve' : 'Linear'})\`;
    }
    if (beatReadout) {
        beatReadout.textContent = program === 'steady'
            ? \`BEAT: \${endBeat.toFixed(1)} Hz\`
            : \`BEAT: \${binauralWaypoints.map(p => p.beat.toFixed(1)).join(' → ')} Hz\`;
    }

    const pLeft = 56;
    const pRight = 18;
    const pTop = 14;
    const pBottom = 22;
    const plotW = Math.max(10, width - pLeft - pRight);
    const plotH = Math.max(10, height - pTop - pBottom);

    // 1. Draw Brainwave Background Bands & Guides
    ctx.font = "bold 9px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    BRAINWAVE_BANDS.forEach(band => {
        const yTopBand = binauralBeatToY(band.max, pTop, plotH);
        const yBottomBand = binauralBeatToY(band.min, pTop, plotH);
        const bandH = Math.max(1, yBottomBand - yTopBand);

        ctx.fillStyle = band.bg;
        ctx.fillRect(pLeft, yTopBand, plotW, bandH);

        ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 4]);
        ctx.beginPath();
        ctx.moveTo(pLeft, yBottomBand);
        ctx.lineTo(pLeft + plotW, yBottomBand);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = band.color;
        ctx.textAlign = "right";
        ctx.fillText(\`\${band.greek} \${band.name}\`, pLeft - 6, yTopBand + Math.min(bandH - 2, 11));
    });

    // 2. Draw Vertical Time Grid Lines
    const timeDivisions = [0, 0.25, 0.5, 0.75, 1.0];
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
    ctx.font = "9px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

    timeDivisions.forEach(frac => {
        const gx = pLeft + frac * plotW;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.07)";
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.moveTo(gx, pTop);
        ctx.lineTo(gx, pTop + plotH);
        ctx.stroke();
        ctx.setLineDash([]);

        const minuteVal = Math.round(frac * duration);
        ctx.fillText(\`\${minuteVal}m\`, gx, pTop + plotH + 14);
    });

    // 3. Compute High-Resolution Multi-Segment Curve Points
    const curveSamples = Math.max(120, Math.round(plotW / 2));
    const curvePoints = [];
    for (let i = 0; i <= curveSamples; i++) {
        const t = i / curveSamples;
        const currentBeat = evaluateBinauralCurveAt(t, binauralWaypoints, curveType);
        const cx = pLeft + t * plotW;
        const cy = binauralBeatToY(currentBeat, pTop, plotH);
        curvePoints.push({ x: cx, y: cy, t, beat: currentBeat });
    }

    // 4. Fill Area Under Curve
    const fillGrad = ctx.createLinearGradient(0, pTop, 0, pTop + plotH);
    fillGrad.addColorStop(0, "rgba(0, 240, 255, 0.25)");
    fillGrad.addColorStop(0.65, "rgba(52, 211, 153, 0.12)");
    fillGrad.addColorStop(1, "rgba(0, 240, 255, 0.01)");

    ctx.beginPath();
    ctx.moveTo(curvePoints[0].x, curvePoints[0].y);
    for (let i = 1; i < curvePoints.length; i++) {
        ctx.lineTo(curvePoints[i].x, curvePoints[i].y);
    }
    ctx.lineTo(pLeft + plotW, pTop + plotH);
    ctx.lineTo(pLeft, pTop + plotH);
    ctx.closePath();
    ctx.fillStyle = fillGrad;
    ctx.fill();

    // 5. Stroke Glowing Multi-Segment Curve
    const strokeGrad = ctx.createLinearGradient(pLeft, 0, pLeft + plotW, 0);
    strokeGrad.addColorStop(0, "#00f0ff");
    strokeGrad.addColorStop(0.5, "#34d399");
    strokeGrad.addColorStop(1, "#fbbf24");

    ctx.beginPath();
    ctx.moveTo(curvePoints[0].x, curvePoints[0].y);
    for (let i = 1; i < curvePoints.length; i++) {
        ctx.lineTo(curvePoints[i].x, curvePoints[i].y);
    }
    ctx.strokeStyle = strokeGrad;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = "rgba(0, 240, 255, 0.5)";
    ctx.shadowBlur = 6;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // 6. Preview Ghost Point when hovering over line
    if (hoverBinauralLineTime >= 0 && hoverBinauralPointIndex < 0 && activeBinauralDragIndex < 0) {
        const ghostX = pLeft + hoverBinauralLineTime * plotW;
        const ghostY = binauralBeatToY(hoverBinauralLineBeat, pTop, plotH);

        ctx.strokeStyle = "rgba(0, 240, 255, 0.9)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([2, 2]);
        ctx.beginPath();
        ctx.arc(ghostX, ghostY, 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "rgba(0, 240, 255, 0.8)";
        ctx.beginPath();
        ctx.arc(ghostX, ghostY, 3.5, 0, Math.PI * 2);
        ctx.fill();

        const hintText = \`+ Tap to add point (\${hoverBinauralLineBeat.toFixed(1)} Hz)\`;
        ctx.font = "bold 9px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
        ctx.fillStyle = "#00f0ff";
        ctx.textAlign = "center";
        const hintY = ghostY > pTop + 24 ? ghostY - 12 : ghostY + 18;
        ctx.fillText(hintText, ghostX, hintY);
    }

    // 7. Draw Waypoints (Audacity-Style Control Handles)
    binauralWaypoints.forEach((pt, idx) => {
        const px = pLeft + pt.time * plotW;
        const py = binauralBeatToY(pt.beat, pTop, plotH);
        const band = getBrainwaveBand(pt.beat);
        const isHovered = (idx === hoverBinauralPointIndex) || (idx === activeBinauralDragIndex);
        const isSelected = (idx === selectedBinauralPointIndex);

        if (isSelected) {
            // Selected glowing pulsing accent ring
            ctx.save();
            ctx.beginPath();
            ctx.arc(px, py, 11, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(0, 240, 255, 0.35)";
            ctx.fill();
            ctx.strokeStyle = "#00f0ff";
            ctx.lineWidth = 2;
            ctx.setLineDash([3, 2]);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();
        } else {
            // Outer Halo Ring
            ctx.beginPath();
            ctx.arc(px, py, isHovered ? 9 : 6.5, 0, Math.PI * 2);
            ctx.fillStyle = isHovered ? "rgba(0, 240, 255, 0.35)" : "rgba(0, 240, 255, 0.15)";
            ctx.fill();
        }

        // Solid Boundary Ring
        ctx.beginPath();
        ctx.arc(px, py, isSelected ? 6.5 : (isHovered ? 5.5 : 4.5), 0, Math.PI * 2);
        ctx.strokeStyle = isSelected ? "#00f0ff" : (isHovered ? "#ffffff" : band.color);
        ctx.lineWidth = isSelected ? 2.5 : 2;
        ctx.stroke();

        // Inner Dot
        ctx.beginPath();
        ctx.arc(px, py, isSelected ? 3.5 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = isSelected ? "#ffffff" : (isHovered ? "#00f0ff" : "#ffffff");
        ctx.fill();

        // Label above or below handle
        ctx.font = "bold 9px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
        ctx.fillStyle = isSelected ? "#00f0ff" : band.color;
        ctx.textAlign = "center";
        const labelY = py > pTop + 20 ? py - (isSelected ? 10 : 8) : py + (isSelected ? 17 : 15);
        ctx.fillText(\`\${pt.beat.toFixed(1)} Hz\`, px, labelY);

        // Tooltip pill for actively hovered, dragged or selected waypoint
        if (isHovered || isSelected) {
            const minAtPoint = (pt.time * duration).toFixed(1);
            const tooltipStr = isSelected
                ? \`Selected Pt \${idx + 1}: \${minAtPoint}m · \${pt.beat.toFixed(1)} Hz (\${band.name}) · Tap again to deselect\`
                : \`Point \${idx + 1}: \${minAtPoint}m · \${pt.beat.toFixed(1)} Hz (\${band.name})\`;
            const tooltipY = py > pTop + 36 ? py - 22 : py + 26;

            ctx.save();
            ctx.font = "bold 10px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
            const textW = ctx.measureText(tooltipStr).width;
            const tX = Math.max(pLeft + textW / 2 + 4, Math.min(width - textW / 2 - 8, px));

            ctx.fillStyle = "rgba(4, 10, 18, 0.94)";
            ctx.strokeStyle = isSelected ? "#00f0ff" : "rgba(0, 240, 255, 0.6)";
            ctx.lineWidth = isSelected ? 1.5 : 1;
            ctx.beginPath();
            ctx.roundRect(tX - textW / 2 - 6, tooltipY - 11, textW + 12, 19, 4);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = isSelected ? "#00f0ff" : "#ffffff";
            ctx.textAlign = "center";
            ctx.fillText(tooltipStr, tX, tooltipY + 2.5);
            ctx.restore();
        }
    });

    // 8. Update Step Breakdown Chips below canvas
    updateBinauralStepChips(duration);

    // 9. Update Delete Point Button state
    updateBinauralDeletePointBtn();

    // 10. Attach Interactive Handlers if not already done
    setupBinauralCanvasInteractions(canvas);
}

function updateBinauralStepChips(duration) {
    const container = document.getElementById('binauralStepsContainer');
    if (!container) return;

    if (binauralWaypoints.length <= 1) {
        container.innerHTML = '';
        return;
    }

    let html = '';
    for (let i = 0; i < binauralWaypoints.length - 1; i++) {
        const p0 = binauralWaypoints[i];
        const p1 = binauralWaypoints[i + 1];
        const t0 = Math.round(p0.time * duration);
        const t1 = Math.round(p1.time * duration);
        const b0 = getBrainwaveBand(p0.beat);
        const b1 = getBrainwaveBand(p1.beat);
        const spanMin = t1 - t0;
        const isSelected = (selectedBinauralPointIndex === i || selectedBinauralPointIndex === i + 1);

        html += \`
            <div class="binaural-step-chip \${isSelected ? 'selected active' : ''}" data-step="\${i}" title="Step \${i + 1}: \${t0} to \${t1} min (\${spanMin}m) · Tap to select waypoint">
                <span style="font-weight: 700; color: #fff;">Step \${i + 1}</span>
                <span style="color: var(--text-muted);">\${t0}–\${t1}m</span>
                <span style="color: \${b0.color};" class="chip-pt-label" data-point-idx="\${i}">\${p0.beat.toFixed(1)}</span>
                <span style="color: var(--text-muted);">→</span>
                <span style="color: \${b1.color};" class="chip-pt-label" data-point-idx="\${i + 1}">\${p1.beat.toFixed(1)} Hz</span>
                \${(i > 0) ? \`<button type="button" class="btn-step-chip-delete" data-del-point="\${i}" title="Delete Point \${i + 1}">&times;</button>\` : ''}
            </div>
        \`;
    }
    container.innerHTML = html;

    if (!container.__wired) {
        container.__wired = true;
        container.addEventListener('click', (e) => {
            const delBtn = e.target.closest('.btn-step-chip-delete');
            if (delBtn) {
                e.stopPropagation();
                const delIdx = parseInt(delBtn.getAttribute('data-del-point'), 10);
                if (delIdx > 0 && delIdx < binauralWaypoints.length - 1) {
                    binauralWaypoints.splice(delIdx, 1);
                    selectedBinauralPointIndex = -1;
                    updateBinauralDeletePointBtn();
                    drawBinauralCurveGraph();
                    updateTherapyMix();
                }
                return;
            }

            const ptLabel = e.target.closest('.chip-pt-label');
            if (ptLabel) {
                const ptIdx = parseInt(ptLabel.getAttribute('data-point-idx'), 10);
                if (!isNaN(ptIdx)) {
                    selectedBinauralPointIndex = (selectedBinauralPointIndex === ptIdx) ? -1 : ptIdx;
                    updateBinauralDeletePointBtn();
                    drawBinauralCurveGraph();
                    return;
                }
            }

            const chip = e.target.closest('.binaural-step-chip');
            if (chip) {
                const stepIdx = parseInt(chip.getAttribute('data-step'), 10);
                const targetPt = (stepIdx + 1 < binauralWaypoints.length) ? stepIdx + 1 : stepIdx;
                selectedBinauralPointIndex = (selectedBinauralPointIndex === targetPt) ? -1 : targetPt;
                updateBinauralDeletePointBtn();
                drawBinauralCurveGraph();
            }
        });
    }
}

function setupBinauralCanvasInteractions(canvas) {
    if (binauralCanvasListenersAttached) return;
    binauralCanvasListenersAttached = true;

    const pLeft = 56;
    const pRight = 18;
    const pTop = 14;
    const pBottom = 22;

    const getCanvasPos = (e) => {
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        const curW = (rect && rect.width > 50) ? rect.width : (canvas.clientWidth || 560);
        const curH = (rect && rect.height > 50) ? rect.height : 135;
        return {
            x: Math.max(0, Math.min(curW, clientX - rect.left)),
            y: Math.max(0, Math.min(curH, clientY - rect.top))
        };
    };

    const findWaypointAt = (pos, hitRadius = 15) => {
        const rect = canvas.getBoundingClientRect();
        const curW = (rect && rect.width > 50) ? rect.width : (canvas.clientWidth || 560);
        const curH = (rect && rect.height > 50) ? rect.height : 135;
        const plotW = Math.max(10, curW - pLeft - pRight);
        const plotH = Math.max(10, curH - pTop - pBottom);
        for (let i = 0; i < binauralWaypoints.length; i++) {
            const pt = binauralWaypoints[i];
            const px = pLeft + pt.time * plotW;
            const py = binauralBeatToY(pt.beat, pTop, plotH);
            const dist = Math.hypot(pos.x - px, pos.y - py);
            if (dist <= hitRadius) return i;
        }
        return -1;
    };

    const handlePointerMove = (pos) => {
        const rect = canvas.getBoundingClientRect();
        const curW = (rect && rect.width > 50) ? rect.width : (canvas.clientWidth || 560);
        const curH = (rect && rect.height > 50) ? rect.height : 135;
        const plotW = Math.max(10, curW - pLeft - pRight);
        const plotH = Math.max(10, curH - pTop - pBottom);
        const curveType = document.getElementById('binauralCurveType')?.value || 'relaxed';

        if (activeBinauralDragIndex >= 0) {
            const idx = activeBinauralDragIndex;
            const newBeat = yToBinauralBeat(pos.y, pTop, plotH);

            if (idx === 0) {
                binauralWaypoints[0].beat = newBeat;
            } else if (idx === binauralWaypoints.length - 1) {
                binauralWaypoints[binauralWaypoints.length - 1].beat = newBeat;
            } else {
                const prevT = binauralWaypoints[idx - 1].time + 0.03;
                const nextT = binauralWaypoints[idx + 1].time - 0.03;
                const rawT = (pos.x - pLeft) / plotW;
                const clampedT = Math.max(prevT, Math.min(nextT, rawT));
                binauralWaypoints[idx].time = Math.round(clampedT * 1000) / 1000;
                binauralWaypoints[idx].beat = newBeat;
            }
            drawBinauralCurveGraph();
            return;
        }

        const hitIdx = findWaypointAt(pos, 12);
        if (hitIdx >= 0) {
            hoverBinauralPointIndex = hitIdx;
            hoverBinauralLineTime = -1;
            canvas.style.cursor = 'grab';
            drawBinauralCurveGraph();
            return;
        }

        hoverBinauralPointIndex = -1;

        if (pos.x >= pLeft && pos.x <= pLeft + plotW) {
            const t = Math.max(0, Math.min(1, (pos.x - pLeft) / plotW));
            const beatAtT = evaluateBinauralCurveAt(t, binauralWaypoints, curveType);
            const cy = binauralBeatToY(beatAtT, pTop, plotH);
            const distToLine = Math.abs(pos.y - cy);

            if (distToLine <= 16) {
                hoverBinauralLineTime = t;
                hoverBinauralLineBeat = beatAtT;
                canvas.style.cursor = 'crosshair';
                drawBinauralCurveGraph();
                return;
            }
        }

        if (hoverBinauralLineTime >= 0) {
            hoverBinauralLineTime = -1;
            hoverBinauralLineBeat = -1;
            canvas.style.cursor = 'default';
            drawBinauralCurveGraph();
        } else {
            canvas.style.cursor = 'default';
        }
    };

    const handlePointerDown = (pos) => {
        if (typeof TiniePro !== 'undefined' && !TiniePro.isUnlocked()) {
            TiniePro.showPaywall('Audacity-Style Binaural Waypoints');
            return;
        }

        const rect = canvas.getBoundingClientRect();
        const curW = (rect && rect.width > 50) ? rect.width : (canvas.clientWidth || 560);
        const curH = (rect && rect.height > 50) ? rect.height : 135;
        const plotW = Math.max(10, curW - pLeft - pRight);
        const plotH = Math.max(10, curH - pTop - pBottom);

        const hitIdx = findWaypointAt(pos, 15);
        if (hitIdx >= 0) {
            // Selecting / deselecting waypoint
            if (selectedBinauralPointIndex === hitIdx) {
                selectedBinauralPointIndex = -1;
            } else {
                selectedBinauralPointIndex = hitIdx;
            }
            activeBinauralDragIndex = hitIdx;
            canvas.style.cursor = 'grabbing';
            updateBinauralDeletePointBtn();
            drawBinauralCurveGraph();
            return;
        }

        // Tapped outside any waypoint: deselect currently selected point
        if (selectedBinauralPointIndex >= 0) {
            selectedBinauralPointIndex = -1;
            updateBinauralDeletePointBtn();
            drawBinauralCurveGraph();
        }

        // If tapping along curve, add a new waypoint
        if (pos.x >= pLeft && pos.x <= pLeft + plotW) {
            const curveType = document.getElementById('binauralCurveType')?.value || 'relaxed';
            const t = Math.max(0.04, Math.min(0.96, (pos.x - pLeft) / plotW));
            const beatAtT = evaluateBinauralCurveAt(t, binauralWaypoints, curveType);
            const cy = binauralBeatToY(beatAtT, pTop, plotH);
            const distToLine = Math.abs(pos.y - cy);

            if (distToLine <= 24) {
                const newBeat = yToBinauralBeat(pos.y, pTop, plotH);
                const newPt = { time: Math.round(t * 1000) / 1000, beat: newBeat };

                binauralWaypoints.push(newPt);
                binauralWaypoints.sort((a, b) => a.time - b.time);
                const newIdx = binauralWaypoints.indexOf(newPt);
                selectedBinauralPointIndex = newIdx;
                activeBinauralDragIndex = newIdx;
                canvas.style.cursor = 'grabbing';

                const progSel = document.getElementById('binauralProgramSelect');
                if (progSel && progSel.value !== 'custom') {
                    progSel.value = 'custom';
                }

                updateBinauralDeletePointBtn();
                drawBinauralCurveGraph();
                updateTherapyMix();
            }
        }
    };

    const handlePointerUp = () => {
        if (activeBinauralDragIndex >= 0) {
            activeBinauralDragIndex = -1;
            canvas.style.cursor = 'default';
            drawBinauralCurveGraph();
            updateTherapyMix();
        }
    };

    canvas.addEventListener('mousemove', (e) => handlePointerMove(getCanvasPos(e)));
    canvas.addEventListener('mousedown', (e) => {
        if (e.button === 0) handlePointerDown(getCanvasPos(e));
    });
    window.addEventListener('mouseup', handlePointerUp);
    canvas.addEventListener('mouseleave', () => {
        if (activeBinauralDragIndex < 0) {
            hoverBinauralPointIndex = -1;
            hoverBinauralLineTime = -1;
            drawBinauralCurveGraph();
        }
    });

    canvas.addEventListener('dblclick', (e) => {
        if (typeof TiniePro !== 'undefined' && !TiniePro.isUnlocked()) {
            TiniePro.showPaywall('Audacity-Style Binaural Waypoints');
            return;
        }
        const pos = getCanvasPos(e);
        const hitIdx = findWaypointAt(pos, 15);
        if (hitIdx > 0 && hitIdx < binauralWaypoints.length - 1) {
            binauralWaypoints.splice(hitIdx, 1);
            selectedBinauralPointIndex = -1;
            hoverBinauralPointIndex = -1;
            updateBinauralDeletePointBtn();
            drawBinauralCurveGraph();
            updateTherapyMix();
        }
    });

    canvas.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        if (typeof TiniePro !== 'undefined' && !TiniePro.isUnlocked()) {
            TiniePro.showPaywall('Audacity-Style Binaural Waypoints');
            return;
        }
        const pos = getCanvasPos(e);
        const hitIdx = findWaypointAt(pos, 15);
        if (hitIdx > 0 && hitIdx < binauralWaypoints.length - 1) {
            binauralWaypoints.splice(hitIdx, 1);
            selectedBinauralPointIndex = -1;
            hoverBinauralPointIndex = -1;
            updateBinauralDeletePointBtn();
            drawBinauralCurveGraph();
            updateTherapyMix();
        }
    });

    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        handlePointerDown(getCanvasPos(e));
    }, { passive: false });

    canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        handlePointerMove(getCanvasPos(e));
    }, { passive: false });

    canvas.addEventListener('touchend', (e) => {
        e.preventDefault();
        handlePointerUp();
    }, { passive: false });

    const deleteBtn = document.getElementById('binauralDeleteWaypointBtn');
    if (deleteBtn) {
        deleteBtn.addEventListener('click', () => {
            if (typeof TiniePro !== 'undefined' && !TiniePro.isUnlocked()) {
                TiniePro.showPaywall('Audacity-Style Binaural Waypoints');
                return;
            }
            if (selectedBinauralPointIndex > 0 && selectedBinauralPointIndex < binauralWaypoints.length - 1) {
                binauralWaypoints.splice(selectedBinauralPointIndex, 1);
                selectedBinauralPointIndex = -1;
                updateBinauralDeletePointBtn();
                drawBinauralCurveGraph();
                updateTherapyMix();
            }
        });
    }

    const addBtn = document.getElementById('binauralAddWaypointBtn');
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            if (typeof TiniePro !== 'undefined' && !TiniePro.isUnlocked()) {
                TiniePro.showPaywall('Audacity-Style Binaural Waypoints');
                return;
            }
            let maxSpan = 0;
            let bestSeg = 0;
            for (let i = 0; i < binauralWaypoints.length - 1; i++) {
                const span = binauralWaypoints[i + 1].time - binauralWaypoints[i].time;
                if (span > maxSpan) {
                    maxSpan = span;
                    bestSeg = i;
                }
            }
            const p0 = binauralWaypoints[bestSeg];
            const p1 = binauralWaypoints[bestSeg + 1];
            const midT = Math.round(((p0.time + p1.time) / 2) * 1000) / 1000;
            const midBeat = Math.round(((p0.beat + p1.beat) / 2) * 10) / 10;

            binauralWaypoints.push({ time: midT, beat: midBeat });
            binauralWaypoints.sort((a, b) => a.time - b.time);
            selectedBinauralPointIndex = binauralWaypoints.findIndex(p => p.time === midT);

            const progSel = document.getElementById('binauralProgramSelect');
            if (progSel && progSel.value !== 'custom') {
                progSel.value = 'custom';
            }

            updateBinauralDeletePointBtn();
            drawBinauralCurveGraph();
            updateTherapyMix();
        });
    }

    const resetBtn = document.getElementById('binauralResetWaypointsBtn');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            if (typeof TiniePro !== 'undefined' && !TiniePro.isUnlocked()) {
                TiniePro.showPaywall('Audacity-Style Binaural Waypoints');
                return;
            }
            const prog = document.getElementById('binauralProgramSelect')?.value || 'slow-down';
            resetBinauralWaypointsForProgram(prog);
            selectedBinauralPointIndex = -1;
            updateBinauralDeletePointBtn();
            drawBinauralCurveGraph();
            updateTherapyMix();
        });
    }

    window.addEventListener('resize', () => {
        if (document.getElementById('binauralCurveCanvas')) {
            drawBinauralCurveGraph();
        }
    });
}

function syncBinauralProgramInputs() {
    const prog = document.getElementById('binauralProgramSelect')?.value || 'slow-down';
    const customBox = document.getElementById('binauralCustomInputs');
    if (customBox) {
        customBox.hidden = prog !== 'custom';
    }
    if (prog !== 'custom') {
        resetBinauralWaypointsForProgram(prog);
    }
    redrawAllBinauralCanvases();
}

function redrawAllBinauralCanvases() {
    drawBinauralCurveGraph();
}

`;

appJs = appJs.slice(0, startIdx) + newImplementation + appJs.slice(endIdx);

// 3. Update binauralProgSelect change event listener to open advanced drawer rather than switchAppView
appJs = appJs.replace(
    /if\s*\(\s*binauralProgSelect\.value\s*===\s*['"]custom['"]\s*\)\s*\{\s*switchAppView\s*\(\s*['"]viewCustomBinaural['"]\s*\);\s*\}/g,
    `if (binauralProgSelect.value === 'custom') {
            const adv = document.getElementById('binauralAdvancedDrawer');
            if (adv) adv.open = true;
            drawBinauralCurveGraph();
        }`
);

// 4. Update switchAppView to gracefully route viewCustomBinaural to viewBinaural and open advanced drawer
appJs = appJs.replace(
    /if\s*\(\s*viewId\s*===\s*['"]viewCustomBinaural['"]\s*\)\s*\{[\s\S]*?syncCustomBinauralWorkshopInputs[\s\S]*?\}/,
    `if (viewId === 'viewCustomBinaural') {
            viewId = 'viewBinaural';
            const adv = document.getElementById('binauralAdvancedDrawer');
            if (adv) adv.open = true;
            drawBinauralCurveGraph();
        }`
);

fs.writeFileSync(appJsPath, appJs, 'utf8');
console.log('Successfully updated js/app.js with sharpened canvas and waypoint selection!');
