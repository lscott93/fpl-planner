const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const PORT = process.env.PORT || 3000;
const FPL = 'https://fantasy.premierleague.com/api/';
const server = http.createServer(async (req,res) => {
  const pathname = new URL(req.url, `http://${req.headers.host}`).pathname;
  if (pathname.startsWith('/api/')) {
    const target = FPL + pathname.slice(5);
    try {
      const upstream = await fetch(target, {headers:{'User-Agent':'FPL-Planner/1.0','Accept':'application/json'}});
      const body = await upstream.text();
      res.writeHead(upstream.status, {'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':'*','Cache-Control':'public, max-age=60'});
      res.end(body);
    } catch (e) {
      res.writeHead(502, {'Content-Type':'application/json'});
      res.end(JSON.stringify({error:'FPL upstream request failed',detail:e.message}));
    }
    return;
  }
  const file = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const full = path.join(__dirname, file);
  if (!full.startsWith(__dirname) || !fs.existsSync(full) || !fs.statSync(full).isFile()) {
    res.writeHead(404); return res.end('Not found');
  }
  res.writeHead(200, {'Content-Type': file.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'});
  fs.createReadStream(full).pipe(res);
});
server.listen(PORT, () => console.log(`FPL Planner running on port ${PORT}`));
