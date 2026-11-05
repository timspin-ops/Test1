const http = require('http');
const fs = require('fs');
const path = require('path');
const cp = require('child_process');

const PORT = 8899;
const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/log') {
    let body = '';
    req.on('data', d => { body += d; });
    req.on('end', () => {
      console.log('[BROWSER]', body);
      res.writeHead(200);
      res.end('ok');
      if (body === 'DONE') {
        setTimeout(() => {
          if (proc) proc.kill();
          server.close();
          process.exit(0);
        }, 500);
      }
    });
    return;
  }

  let reqPath = req.url.split('?')[0];
  if (reqPath === '/') reqPath = '/index.html';
  const filePath = path.join(__dirname, '..', reqPath);
  if (!fs.existsSync(filePath)) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  const mime = {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.mp3': 'audio/mpeg'
  }[ext] || 'application/octet-stream';

  const stat = fs.statSync(filePath);
  res.writeHead(200, {
    'Content-Type': mime,
    'Content-Length': stat.size,
    'Access-Control-Allow-Origin': '*'
  });
  fs.createReadStream(filePath).pipe(res);
});

let proc = null;
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  proc = cp.spawn(edgePath, [
    '--headless=new',
    '--disable-gpu',
    '--autoplay-policy=no-user-gesture-required',
    `http://127.0.0.1:${PORT}/scratch/test_audio_decoding.html`
  ]);

  setTimeout(() => {
    console.log('Timeout reached');
    if (proc) proc.kill();
    server.close();
    process.exit(0);
  }, 30000);
});
