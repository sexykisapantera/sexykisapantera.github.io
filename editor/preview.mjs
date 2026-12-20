import fs from 'node:fs'

const types={js:'text/javascript',css:'text/css',woff2:'font/woff2',svg:'image/svg+xml'}
const assets=new Set(['app.js','catalog.js','works.js','viewer.js','echo-cursor.js','style.css','viewer.css','gothic.css'])
export function preview(req,res,site){
 const path=req.url.split('?')[0].slice(1)
 if(path==='preview'){
  res.setHeader('Content-Type','text/html; charset=utf-8')
  res.setHeader('Content-Security-Policy', "frame-ancestors 'self'; default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: "+site+"; media-src 'self' blob: "+site+"; object-src 'none'; base-uri 'none'; form-action 'none'")
  const html=fs.readFileSync('index.html','utf8')
   .replace(/<script>document\.write.*content\.js.*<\/script>/,'<script defer src="draft.js"></script>')
   .replace(/<script>document\.write.*works\.js.*<\/script>/,'<script defer src="works.js"></script>')
  return res.end(html)
 }
 if(path==='draft.js'){
  res.setHeader('Content-Type','text/javascript')
  return res.end(`const content=structuredClone(window.frameElement.previewData)
   document.addEventListener('click',e=>{
    const a=e.target.closest('a')
    if(a&&!a.getAttribute('href')?.startsWith('#'))e.preventDefault()
   },true)`)
 }
 if(assets.has(path)||/^(?:[a-z0-9-]+\.woff2|assets\/[a-z0-9-]+\.svg)$/i.test(path)){
  if(fs.existsSync(path)){
   res.setHeader('Content-Type',types[path.split('.').pop()])
   return res.end(fs.readFileSync(path))
  }
 }
 if(/^[a-z0-9_/-]+\.(?:webp|png|jpe?g|mp4|webm)$/i.test(path)){
  res.writeHead(302,{Location:site+path})
  return res.end()
 }
 res.writeHead(404);res.end()
}
