@echo off
setlocal
cd /d "%~dp0"
set PORT=8086
set VER=0.9.3
echo Starting The Scent of 1986 (Beta v%VER%) from "%CD%"
echo URL: http://127.0.0.1:%PORT%/index.html?v=%VER%
echo Keep this window open while playing. Close it when you are done.

for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":%PORT% " ^| findstr "LISTENING"') do taskkill /F /PID %%a >nul 2>nul

where python >nul 2>nul
if %errorlevel%==0 (
  start "" "http://127.0.0.1:%PORT%/index.html?v=%VER%"
  python -c "import http.server; H=type('H',(http.server.SimpleHTTPRequestHandler,),{'end_headers':lambda s:(s.send_header('Cache-Control','no-store, no-cache, must-revalidate'),s.send_header('Pragma','no-cache'),http.server.SimpleHTTPRequestHandler.end_headers(s))}); http.server.ThreadingHTTPServer(('127.0.0.1',%PORT%),H).serve_forever()"
  goto :eof
)

where py >nul 2>nul
if %errorlevel%==0 (
  start "" "http://127.0.0.1:%PORT%/index.html?v=%VER%"
  py -3 -c "import http.server; H=type('H',(http.server.SimpleHTTPRequestHandler,),{'end_headers':lambda s:(s.send_header('Cache-Control','no-store, no-cache, must-revalidate'),s.send_header('Pragma','no-cache'),http.server.SimpleHTTPRequestHandler.end_headers(s))}); http.server.ThreadingHTTPServer(('127.0.0.1',%PORT%),H).serve_forever()"
  goto :eof
)

where node >nul 2>nul
if %errorlevel%==0 (
  start "" "http://127.0.0.1:%PORT%/index.html?v=%VER%"
  node -e "const http=require('http'),fs=require('fs'),path=require('path'),m={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png'};http.createServer((q,s)=>{let u=decodeURIComponent((q.url||'/').split('?')[0]);if(u==='/')u='/index.html';let f=path.join(process.cwd(),u);if(!f.startsWith(process.cwd())||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end();}s.writeHead(200,{'Content-Type':m[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store, no-cache, must-revalidate'});fs.createReadStream(f).pipe(s);}).listen(%PORT%,'127.0.0.1');"
  goto :eof
)

start "" "http://127.0.0.1:%PORT%/index.html?v=%VER%"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$l=New-Object System.Net.HttpListener;$l.Prefixes.Add('http://127.0.0.1:%PORT%/');$l.Start();$m=@{'.html'='text/html';'.js'='text/javascript';'.json'='application/json';'.webmanifest'='application/manifest+json';'.png'='image/png'};while($l.IsListening){$c=$l.GetContext();$u=[Uri]::UnescapeDataString($c.Request.Url.AbsolutePath);if($u -eq '/'){$u='/index.html'};$f=Join-Path $PWD $u.TrimStart('/');if(Test-Path $f -PathType Leaf){$b=[IO.File]::ReadAllBytes($f);$e=[IO.Path]::GetExtension($f);$c.Response.ContentType=($m[$e]??'application/octet-stream');$c.Response.Headers.Add('Cache-Control','no-store, no-cache, must-revalidate');$c.Response.ContentLength64=$b.Length;$c.Response.OutputStream.Write($b,0,$b.Length)}else{$c.Response.StatusCode=404};$c.Response.OutputStream.Close()}"
