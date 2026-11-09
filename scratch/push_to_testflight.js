const fs = require('fs');
const path = require('path');
const cp = require('child_process');

let git = null;
const candidates = [
  'C:\\Program Files\\Git\\cmd\\git.exe',
  'C:\\Users\\timsp\\AppData\\Local\\Programs\\Git\\cmd\\git.exe'
];
for (const c of candidates) {
  if (fs.existsSync(c)) { git = c; break; }
}

const localAppData = process.env.LOCALAPPDATA || 'C:\\Users\\timsp\\AppData\\Local';
if (!git && localAppData) {
  const base = path.join(localAppData, 'GitHubDesktop');
  if (fs.existsSync(base)) {
    for (const d of fs.readdirSync(base)) {
      const cand = path.join(base, d, 'resources', 'app', 'git', 'cmd', 'git.exe');
      if (fs.existsSync(cand)) { git = cand; break; }
    }
  }
}

if (!git) {
  console.error('Could not find git.exe');
  process.exit(1);
}

console.log('Using Git executable:', git);

function runGit(args) {
  console.log('> git ' + args);
  return cp.execSync(`"${git}" ${args}`, { encoding: 'utf8', stdio: 'pipe' });
}

try {
  // Stage production files for CortexWave iOS TestFlight build
  const pathsToStage = [
    'index.html',
    'style.css',
    'capacitor.config.json',
    'package.json',
    'js',
    'www',
    'ios',
    '.github/workflows/build-ios.yml',
    'fastlane'
  ];
  runGit('add ' + pathsToStage.map(p => `"${p}"`).join(' '));

  const status = runGit('status -s');
  console.log('Staged status:\n' + status);

  try {
    const commitOut = runGit('commit -m "Release CortexWave v1.0: 2s crossfade, tactile click, PrivacyInfo, Founder lock, TestFlight"');
    console.log(commitOut);
  } catch (commitErr) {
    console.log('Commit note:', commitErr.stdout || commitErr.message);
  }

  const pushOut = runGit('push origin main');
  console.log('Push complete:\n' + pushOut);
} catch (err) {
  console.error('Git operation failed:', err.stderr || err.stdout || err.message);
  process.exit(1);
}
