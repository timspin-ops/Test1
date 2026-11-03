const fs = require('fs');

let indexHtml = fs.readFileSync('index.html', 'utf8');

const target = `                <!-- Visual Sound Sequence Player -->
                <div class="detailed-ab-player">
                    <div class="ab-sequence-card" id="cardToneA">
                        <span class="ab-seq-badge">TONE A</span>
                        <div class="ab-seq-soundwave" id="waveToneA">
                            <span></span><span></span><span></span><span></span>
                        </div>
                        <span class="ab-seq-status" id="statusToneA">Ready</span>
                    </div>

                    <div class="ab-sequence-gap">
                        <span class="gap-text">250ms silence</span>
                    </div>

                    <div class="ab-sequence-card" id="cardToneB">
                        <span class="ab-seq-badge">TONE B</span>
                        <div class="ab-seq-soundwave" id="waveToneB">
                            <span></span><span></span><span></span><span></span>
                        </div>
                        <span class="ab-seq-status" id="statusToneB">Ready</span>
                    </div>
                </div>

                <!-- Sequence Replay Button -->
                <div style="text-align: center; margin: 12px 0 16px 0;">
                    <button type="button" id="btnDetailedReplaySeq" class="detailed-replay-btn">
                        <span>&#9654; Replay Sequence (Tone A &rarr; Tone B)</span>
                    </button>
                </div>

                <div class="detailed-decision-title">Which tone is closer to your tinnitus?</div>

                <!-- 5 Large Touch Decision Buttons (Accessible Mobile-First) -->
                <div class="detailed-choice-grid">
                    <button type="button" class="detailed-choice-btn btn-choice-a" data-choice="A">
                        <strong>Tone A is Closer</strong>
                        <span>Pitch feels nearer to internal sound</span>
                    </button>
                    <button type="button" class="detailed-choice-btn btn-choice-b" data-choice="B">
                        <strong>Tone B is Closer</strong>
                        <span>Pitch feels nearer to internal sound</span>
                    </button>
                    <button type="button" class="detailed-choice-btn btn-choice-same" data-choice="same">
                        <strong>Both Sound Identical / Equal</strong>
                        <span>Both tones feel equally close</span>
                    </button>
                    <button type="button" class="detailed-choice-btn btn-choice-unsure" data-choice="cant_tell">
                        <strong>Can't Tell / Unsure</strong>
                        <span>Hard to distinguish difference</span>
                    </button>
                    <button type="button" class="detailed-choice-btn btn-choice-silent" data-choice="cant_hear">
                        <strong>Can't Hear Either Tone</strong>
                        <span>Boost volume or test different range</span>
                    </button>
                </div>`;

const replacement = `                <div class="detailed-decision-prompt">Tap the tone box that feels closer to your tinnitus:</div>

                <!-- Clickable Tone A & Tone B Choice Boxes (1-Tap Selection) -->
                <div class="detailed-ab-player">
                    <button type="button" class="ab-sequence-card detailed-tone-box" id="cardToneA" data-choice="A" aria-label="Tone A is Closer">
                        <div class="ab-box-top-row">
                            <span class="ab-seq-badge">TONE A</span>
                            <span class="ab-tap-hint">Tap if Closer</span>
                        </div>
                        <div class="ab-seq-soundwave" id="waveToneA">
                            <span></span><span></span><span></span><span></span>
                        </div>
                        <strong class="ab-tone-title">Tone A is Closer</strong>
                        <span class="ab-seq-status" id="statusToneA">Playing 1st...</span>
                    </button>

                    <div class="ab-sequence-gap">
                        <span class="gap-text">250ms silence</span>
                    </div>

                    <button type="button" class="ab-sequence-card detailed-tone-box" id="cardToneB" data-choice="B" aria-label="Tone B is Closer">
                        <div class="ab-box-top-row">
                            <span class="ab-seq-badge">TONE B</span>
                            <span class="ab-tap-hint">Tap if Closer</span>
                        </div>
                        <div class="ab-seq-soundwave" id="waveToneB">
                            <span></span><span></span><span></span><span></span>
                        </div>
                        <strong class="ab-tone-title">Tone B is Closer</strong>
                        <span class="ab-seq-status" id="statusToneB">Playing 2nd...</span>
                    </button>
                </div>

                <!-- Other Options List Below (Same, Can't Tell, Can't Hear, Replay) -->
                <div class="detailed-other-options-wrap">
                    <span class="detailed-other-label">Other Responses:</span>
                    <div class="detailed-other-buttons-row">
                        <button type="button" class="detailed-secondary-choice-btn" data-choice="same" title="Both tones feel equally close">
                            <span>= Sound Same</span>
                        </button>
                        <button type="button" class="detailed-secondary-choice-btn" data-choice="cant_tell" title="Cannot tell a difference">
                            <span>? Can't Tell</span>
                        </button>
                        <button type="button" class="detailed-secondary-choice-btn" data-choice="cant_hear" title="Cannot hear either tone">
                            <span>🔇 Can't Hear</span>
                        </button>
                        <button type="button" id="btnDetailedReplaySeq" class="detailed-secondary-choice-btn detailed-replay-chip" title="Replay Tone A and Tone B sequence">
                            <span>&#9654; Replay A &rarr; B</span>
                        </button>
                    </div>
                </div>`;

if (indexHtml.includes(target)) {
    indexHtml = indexHtml.replace(target, replacement);
    fs.writeFileSync('index.html', indexHtml, 'utf8');
    console.log('✓ Successfully replaced with direct clickable Tone A / Tone B boxes!');
} else {
    console.error('Target not found in index.html');
}
