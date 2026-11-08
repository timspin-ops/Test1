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

if (!git && process.env.LOCALAPPDATA) {
  const base = path.join(process.env.LOCALAPPDATA, 'GitHubDesktop');
  if (fs.existsSync(base)) {
    for (const d of fs.readdirSync(base)) {
      const cand = path.join(base, d, 'resources', 'app', 'git', 'cmd', 'git.exe');
      if (fs.existsSync(cand)) { git = cand; break; }
    }
  }
}

console.log('Detected Git executable:', git);

if (git) {
  try {
    const status = cp.execSync(`"${git}" status -s`, { encoding: 'utf8' });
    console.log('--- GIT STATUS ---');
    console.log(status || '(Clean working directory)');
  } catch (err) {
    console.error('Error running git status:', err.message);
  }
}
