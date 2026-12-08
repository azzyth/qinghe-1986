@echo off
setlocal
cd /d "%~dp0"
set PORT=8086
echo Starting The Scent of 1986 at http://127.0.0.1:%PORT%
echo Keep this window open while playing. Close it when you are done.

where python >nul 2>nul
if %errorlevel%==0 (
  start "" "http://127.0.0.1:%PORT%/index.html"
  python -m http.server %PORT% --bind 127.0.0.1
  goto :eof
)

where py >nul 2>nul
if %errorlevel%==0 (
  start "" "http://127.0.0.1:%PORT%/index.html"
  py -3 -m http.server %PORT% --bind 127.0.0.1
  goto :eof
)

where node >nul 2>nul
if %errorlevel%==0 (
  start "" "http://127.0.0.1:%PORT%/index.html"
  node -e "const http=require('http'),fs=require('fs'),path=require('path'),m={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png'};http.createServer((q,s)=>{let u=decodeURIComponent((q.url||'/').split('?')[0]);if(u==='/')u='/index.html';let f=path.join(process.cwd(),u);if(!f.startsWith(process.cwd())||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end();}s.writeHead(200,{'Content-Type':m[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s);}).listen(%PORT%,'127.0.0.1');"
  goto :eof
)

start "" "http://127.0.0.1:%PORT%/index.html"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$l=New-Object System.Net.HttpListener;$l.Prefixes.Add('http://127.0.0.1:%PORT%/');$l.Start();$m=@{'.html'='text/html';'.js'='text/javascript';'.json'='application/json';'.webmanifest'='application/manifest+json';'.png'='image/png'};while($l.IsListening){$c=$l.GetContext();$u=[Uri]::UnescapeDataString($c.Request.Url.AbsolutePath);if($u -eq '/'){$u='/index.html'};$f=Join-Path $PWD $u.TrimStart('/');if(Test-Path $f -PathType Leaf){$b=[IO.File]::ReadAllBytes($f);$e=[IO.Path]::GetExtension($f);$c.Response.ContentType=($m[$e]??'application/octet-stream');$c.Response.ContentLength64=$b.Length;$c.Response.OutputStream.Write($b,0,$b.Length)}else{$c.Response.StatusCode=404};$c.Response.OutputStream.Close()}"
