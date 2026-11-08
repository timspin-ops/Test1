const fs = require('fs');
const path = require('path');

// 1. Prepare new hearth-button.js content
const RAIN_SVG = `
<!-- ============ 4 · LIVING RAIN ============ -->
<svg class="scene scene--rain" viewBox="0 0 220 220" aria-hidden="true"><defs>
 <linearGradient id="rSky" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#040b15"/>
  <stop offset=".4" stop-color="#091b2e"/>
  <stop offset=".75" stop-color="#113047"/>
  <stop offset="1" stop-color="#06121f"/>
 </linearGradient>
 <radialGradient id="rMoon" cx="68%" cy="28%" r="65%">
  <stop offset="0" stop-color="#8ce4ff" stop-opacity=".42"/>
  <stop offset=".4" stop-color="#2c6d8c" stop-opacity=".18"/>
  <stop offset="1" stop-color="#091b2e" stop-opacity="0"/>
 </radialGradient>
 <linearGradient id="rMistGrad" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0" stop-color="#8ae0ff" stop-opacity="0"/>
  <stop offset=".5" stop-color="#8ae0ff" stop-opacity=".22"/>
  <stop offset="1" stop-color="#8ae0ff" stop-opacity="0"/>
 </linearGradient>
 <linearGradient id="rPuddle" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#0e2a3c"/>
  <stop offset=".35" stop-color="#071824"/>
  <stop offset="1" stop-color="#020910"/>
 </linearGradient>
 <linearGradient id="rDrop" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#eaf8ff" stop-opacity="0"/>
  <stop offset=".6" stop-color="#c0eaff" stop-opacity=".6"/>
  <stop offset="1" stop-color="#ffffff" stop-opacity=".95"/>
 </linearGradient>
 <linearGradient id="rDropBack" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#70bada" stop-opacity="0"/>
  <stop offset="1" stop-color="#a8e4fc" stop-opacity=".45"/>
 </linearGradient>
 <radialGradient id="rGlint">
  <stop offset="0" stop-color="#ffffff"/>
  <stop offset=".4" stop-color="#a0e0ff" stop-opacity=".8"/>
  <stop offset="1" stop-color="#a0e0ff" stop-opacity="0"/>
 </radialGradient>
</defs>
 <rect width="220" height="220" fill="url(#rSky)"/>
 <circle class="sun" cx="150" cy="62" r="75" fill="url(#rMoon)"/>
 
 <!-- Atmospheric misty cloud layers -->
 <rect class="mist" x="-60" y="75" width="340" height="48" fill="url(#rMistGrad)"/>
 <rect class="mist m2" x="-60" y="110" width="340" height="40" fill="url(#rMistGrad)" opacity=".65"/>

 <!-- Background subtle drizzle (layer 1 - fine, angled ~12deg) -->
 <g stroke="url(#rDropBack)" stroke-width="0.85" stroke-linecap="round" opacity=".7">
  <line class="rain-streak r-d1" x1="25" y1="-20" x2="19" y2="20"/>
  <line class="rain-streak r-d2" x1="55" y1="-20" x2="49" y2="20"/>
  <line class="rain-streak r-d3" x1="85" y1="-20" x2="79" y2="20"/>
  <line class="rain-streak r-d4" x1="115" y1="-20" x2="109" y2="20"/>
  <line class="rain-streak r-d5" x1="145" y1="-20" x2="139" y2="20"/>
  <line class="rain-streak r-d6" x1="175" y1="-20" x2="169" y2="20"/>
  <line class="rain-streak r-d7" x1="205" y1="-20" x2="199" y2="20"/>
  
  <line class="rain-streak r-d3" x1="40" y1="35" x2="34" y2="75"/>
  <line class="rain-streak r-d5" x1="70" y1="35" x2="64" y2="75"/>
  <line class="rain-streak r-d1" x1="100" y1="35" x2="94" y2="75"/>
  <line class="rain-streak r-d7" x1="130" y1="35" x2="124" y2="75"/>
  <line class="rain-streak r-d2" x1="160" y1="35" x2="154" y2="75"/>
  <line class="rain-streak r-d4" x1="190" y1="35" x2="184" y2="75"/>

  <line class="rain-streak r-d6" x1="30" y1="95" x2="24" y2="135"/>
  <line class="rain-streak r-d2" x1="60" y1="95" x2="54" y2="135"/>
  <line class="rain-streak r-d4" x1="90" y1="95" x2="84" y2="135"/>
  <line class="rain-streak r-d7" x1="120" y1="95" x2="114" y2="135"/>
  <line class="rain-streak r-d1" x1="150" y1="95" x2="144" y2="135"/>
  <line class="rain-streak r-d5" x1="180" y1="95" x2="174" y2="135"/>
 </g>

 <!-- Foreground luminous rain needles (layer 2 - fast, bright streaks cutting through) -->
 <g stroke="url(#rDrop)" stroke-width="1.35" stroke-linecap="round">
  <line class="rain-streak-fg r-f1" x1="36" y1="-30" x2="29" y2="28"/>
  <line class="rain-streak-fg r-f2" x1="78" y1="-30" x2="71" y2="28"/>
  <line class="rain-streak-fg r-f3" x1="112" y1="-30" x2="105" y2="28"/>
  <line class="rain-streak-fg r-f4" x1="156" y1="-30" x2="149" y2="28"/>
  <line class="rain-streak-fg r-f5" x1="194" y1="-30" x2="187" y2="28"/>
  <line class="rain-streak-fg r-f6" x1="48" y1="60" x2="41" y2="118"/>
  <line class="rain-streak-fg r-f7" x1="94" y1="60" x2="87" y2="118"/>
  <line class="rain-streak-fg r-f1" x1="138" y1="60" x2="131" y2="118"/>
  <line class="rain-streak-fg r-f3" x1="178" y1="60" x2="171" y2="118"/>
  <line class="rain-streak-fg r-f5" x1="68" y1="120" x2="61" y2="178"/>
  <line class="rain-streak-fg r-f2" x1="122" y1="120" x2="115" y2="178"/>
  <line class="rain-streak-fg r-f4" x1="164" y1="120" x2="157" y2="178"/>
 </g>

 <!-- Reflective dark water puddle base -->
 <path d="M-10,166 C35,160 85,170 135,162 S195,165 230,162 V230 H-10 Z" fill="url(#rPuddle)"/>
 <path d="M-10,166 C35,160 85,170 135,162 S195,165 230,162" fill="none" stroke="#5bb0d6" stroke-width="0.9" opacity=".55"/>

 <!-- Concentric water ripples expanding on puddle surface -->
 <g fill="none" stroke="#84dbfa">
  <ellipse class="r-rip r-rip-1" cx="64" cy="180" rx="1" ry="0.4"/>
  <ellipse class="r-rip r-rip-2" cx="132" cy="174" rx="1" ry="0.4"/>
  <ellipse class="r-rip r-rip-3" cx="174" cy="190" rx="1" ry="0.4"/>
  <ellipse class="r-rip r-rip-4" cx="96" cy="200" rx="1" ry="0.4"/>
  <ellipse class="r-rip r-rip-5" cx="152" cy="204" rx="1" ry="0.4"/>
 </g>

 <!-- Droplet splash motes bouncing off the water -->
 <g fill="#e0f6ff">
  <circle class="r-splash r-sp1" cx="64" cy="179" r="1.1"/>
  <circle class="r-splash r-sp2" cx="132" cy="173" r="1.0"/>
  <circle class="r-splash r-sp3" cx="174" cy="189" r="1.2"/>
  <circle class="r-splash r-sp4" cx="96" cy="199" r="0.9"/>
 </g>

 <!-- Condensation / droplets resting on glass lens face with soft glints -->
 <g fill="url(#rGlint)">
  <circle class="r-bead" style="--d:0s" cx="44" cy="88" r="2.2"/>
  <circle class="r-bead" style="--d:-1.8s" cx="172" cy="74" r="1.8"/>
  <circle class="r-bead" style="--d:-3.2s" cx="82" cy="142" r="2.5"/>
  <circle class="r-bead" style="--d:-0.9s" cx="156" cy="136" r="1.7"/>
  <circle class="r-bead" style="--d:-2.4s" cx="120" cy="52" r="2.0"/>
 </g>
</svg>
`.trim();

console.log('Rain SVG length:', RAIN_SVG.length);
