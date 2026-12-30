const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const chat = require('./api/chat')
const port = Number(process.env.PORT || 8174)
const types = {html:'text/html',css:'text/css',js:'text/javascript',png:'image/png',jpg:'image/jpeg',woff:'font/woff',ttf:'font/ttf',svg:'image/svg+xml'}
http.createServer((req,res) => {
  res.setHeader('X-Content-Type-Options','nosniff')
  if (!['localhost:'+port,'127.0.0.1:'+port].includes(req.headers.host)) return res.writeHead(403).end()
  const url = req.url.split('?')[0]
  if (url === '/api/chat') return chat(req,res)
  const file = url === '/' ? '/index.html' : url
  const type = types[file.split('.').pop()]
  if (req.method !== 'GET' || !type || !/^\/(index\.html|(?:css|js|fonts|images)\/[\w./-]+)$/.test(file) || file.includes('..')) return res.writeHead(404).end()
  fs.readFile(path.join(__dirname,file), (err,data) => {
    if (err) return res.writeHead(404).end()
    res.setHeader('Content-Type',type)
    res.end(data)
  })
}).listen(port,'127.0.0.1',()=>console.log('Portfolio http://localhost:'+port))
