import http from 'node:http'
import {readFile,stat} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
const folder=fileURLToPath(new URL('./dist/',import.meta.url)),port=4197
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.txt':'text/plain','.svg':'image/svg+xml'}
const server=http.createServer(async(req,res)=>{
 try {
   const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
   const file=path.resolve(folder,'.'+(pathname==='/'?'/index.html':pathname))
   if(path.relative(folder,file).startsWith('..') || !(await stat(file)).isFile())throw Error()
   res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'})
   res.end(await readFile(file))
 } catch {res.writeHead(404);res.end('File unavailable')}
})
server.on('error',err=>{console.error(err.code==='EADDRINUSE'?'Port 4197 is already in use. If the lab is running, open http://127.0.0.1:4197':err.message);process.exitCode=1})
server.listen(port,'127.0.0.1',()=>console.log('Open http://127.0.0.1:4197 in your browser. Press Ctrl+C to stop.'))

