import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
const execute=promisify(execFile)
const jobs=new Map()
import {createHash} from 'node:crypto'
import {receive,take} from './uploads.mjs'
import {categoryList,editCategories} from './categories.mjs'
import {preview} from './preview.mjs'
import {settings,update} from './content.mjs'
import http from 'node:http'
import fs from 'node:fs'
import {execFileSync as exec} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import catalog from '../catalog.js'
import {fileURLToPath} from 'node:url'
import os from 'node:os'
const page=fs.readFileSync(new URL('page.txt',import.meta.url),'utf8').replace('<!--settings-->',()=>fs.readFileSync(new URL('settings.txt',import.meta.url),'utf8'))
.replace('<!--manage-->',()=>fs.readFileSync(new URL('manage.txt',import.meta.url),'utf8'))
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const cloud=process.env.CODESPACE_NAME
const origin=cloud?'https://'+cloud+'-4174.'+process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:'http://127.0.0.1:4175'
const token=randomUUID()
const site='https://sexykisapantera.github.io/'
function entries(){
 const rows=[]
 for(const [group,types] of Object.entries(catalog.baseGroups))
  for(const [kind,ids] of Object.entries(types))
   ids.forEach((id,i)=>rows.push({group,kind,id,title:catalog.names[id]||kind+' '+(i+1)}))
 for(const item of works()){
  if(item.category)continue
  if(item.order){
   const rank=id=>item.order.indexOf(id)
   rows.sort((a,b)=>rank(a.id)-rank(b.id))
  }else if(item.removed){const i=rows.findIndex(x=>x.id===item.id);if(i>=0)rows.splice(i,1)}
  else rows.unshift(item)
 }
 return rows
}
const run=(bin,...args)=>exec(bin,args,{encoding:'utf8',timeout:300000,env:{...process.env,GIT_TERMINAL_PROMPT:'0'}}).trim()
const git=(...a)=>run('git',...a)
const push=()=>cloud?git('push','origin','main'):git('-c','credential.helper=','-c','credential.helper=!gh auth git-credential','push','origin','main')
const prefix='const portfolioWorks = '
const works=()=>JSON.parse(fs.readFileSync('works.js','utf8').slice(prefix.length))
const categories=()=>categoryList(settings().data,catalog.baseGroups,works())
async function prepare(input,dir,item){
 const {kind,id}=item
 const path=(p='',ext='webp')=>dir+'/'+p+id+'.'+ext
 const ff=(src,...args)=>execute('ffmpeg',['-v','error','-y','-protocol_whitelist','file','-i',src,...args],{timeout:1200000})
 const probe=src=>JSON.parse(run('ffprobe','-v','error','-protocol_whitelist','file','-select_streams','v:0','-show_entries','stream=width,height:format=duration','-of','json',src))
 const meta=probe(input)
 if(!meta.streams[0]|| (kind==='video')!==!!Number(meta.format.duration))throw Error('Проверь формат файла и тип работы')
 const video=kind==='video'
 if(video){
  const movie=path('','mp4')
  await ff(input,'-map','0:v:0','-map','0:a?','-vf','scale=min(1920\\,iw):min(1920\\,ih):force_original_aspect_ratio=decrease:force_divisible_by=2','-c:v','libx264','-pix_fmt','yuv420p','-crf','22','-c:a','aac','-movflags','+faststart',movie)
  if(fs.statSync(movie).size>99000000)throw Error('Видео после сжатия больше 99 МБ')
  input=movie
  item.seconds=Math.round(+meta.format.duration)
 }
 const png=dir+'/frame.png'
 for(const p of video?['f','t','c','s']:['','m','t','c','s']){
  const n=({'':2400,m:1280,t:800,c:400,s:200,f:1440})[p]
  const filter=p==='c'?'scale=400:400:force_original_aspect_ratio=increase,crop=400:400':
   'scale=min('+n+'\\,iw):min('+n+'\\,ih):force_original_aspect_ratio=decrease'
  await ff(input,'-frames:v','1','-vf',filter,png)
  run('cwebp','-quiet','-q',p? '85':'93',png,'-o',path(p))
 }
 Object.assign(item,probe(video?input:path()).streams[0])
 return fs.readdirSync(dir).filter(f=>/\.(webp|mp4)$/.test(f))
}
if(cloud&&run('gh','api','user','--jq','.login').toLowerCase()!=='sexykisapantera')throw Error('Нужен аккаунт владельца')
let busy=false
http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Security-Policy',"frame-ancestors 'none'; default-src 'self' blob:; script-src 'unsafe-inline'; style-src 'unsafe-inline'; media-src 'self' blob: https://sexykisapantera.github.io; img-src 'self' blob: https://sexykisapantera.github.io")
 res.setHeader('Content-Type','text/plain; charset=utf-8')
 if(!cloud&&req.headers.host!==origin.slice(7)){res.writeHead(403);return res.end()}
 if(req.method==='GET'&&req.url==='/'){
  res.setHeader('Content-Type','text/html; charset=utf-8')
  return res.end(page.replace('TOKEN',token))
 }
 if(req.method==='GET'&&req.url==='/upload-sample'){
  const sample=entries().filter(x=>x.kind==='video'&&Number.isSafeInteger(x.id))
   .map(x=>'media/'+x.id+'.mp4').filter(f=>fs.existsSync(f))
   .sort((a,b)=>fs.statSync(b).size-fs.statSync(a).size)[0]
  if(!sample){res.writeHead(404);return res.end('Нет видео для проверки')}
  res.setHeader('Content-Type','video/mp4')
  res.setHeader('Content-Length',fs.statSync(sample).size)
  const stream=fs.createReadStream(sample)
  stream.on('error',()=>res.destroy())
  return stream.pipe(res)
 }
 if(req.method==='GET')return preview(req,res,site)
 // Codespaces can rewrite Origin at its reverse proxy. Require browser
 // same-origin metadata in that case, in addition to the session token.
 const sameOrigin=req.headers.origin===origin||(cloud&&req.headers['sec-fetch-site']==='same-origin')
 if(req.method!=='POST'||!sameOrigin||req.headers['x-editor']!==token){res.writeHead(403);return res.end('Обнови страницу')}
 if(req.url==='/upload-status'){
  const job=jobs.get(req.headers['x-id'])
  if(!job){res.writeHead(404);return res.end('Проверка недоступна. Обнови список работ.')}
  return res.end(JSON.stringify(job))
 }
 if(busy){res.writeHead(409);return res.end('Сервер обрабатывает предыдущую операцию. Дождись завершения.')}
 busy=true
 let job,dir
 try{
  if(req.url==='/upload-start'||req.url==='/upload-part')return await receive(req,res)
  if(git('branch','--show-current')!=='main'||git('status','--porcelain','--untracked-files=no'))throw Error('В проекте есть изменения. Проверь Git.')
  if(req.url==='/status'||req.url==='/content-status'){
   const target=req.url==='/status'?'works.js':'content.js'
   const live=await fetch(site+target+'?v='+Date.now(),{signal:AbortSignal.timeout(9000)})
   return res.end(live.ok&&(await live.text()).trim()===fs.readFileSync(target,'utf8').trim()?'live':'pending')
  }
  if(req.url!=='/retry'){
   git('pull','--ff-only','origin','main')
   if(git('rev-parse','HEAD')!==git('rev-parse','origin/main'))throw Error('Предыдущая отправка не завершена. Повтори отправку.')
  }
  if(req.url==='/library')return res.end(JSON.stringify({rows:entries(),categories:categories()}))
  if(req.url==='/list')return res.end(JSON.stringify(entries()))
  if(req.url==='/settings')return res.end(JSON.stringify({...settings(),rows:entries()}))
  if(req.url==='/content'){
   dir=fs.mkdtempSync(os.tmpdir()+'/portfolio-')
   await update(req,dir,run,git)
   push()
  }else if(req.url==='/categories'){
   let body=''
   req.setEncoding('utf8')
   for await(const chunk of req){body+=chunk;if(body.length>500000)throw Error('Слишком большой список')}
   const {data}=settings(),items=works()
   editCategories(data,catalog.baseGroups,items,JSON.parse(body))
   const files=[]
   for(const [file,source] of [['content.js','const content = '+JSON.stringify(data,null,2)],['works.js',prefix+JSON.stringify(items,null,2)]]){
    if(fs.readFileSync(file,'utf8').trim()===source)continue
    fs.writeFileSync(file,source+'\n');files.push(file)
   }
   if(!files.length)throw Error('Нет изменений')
   git('-c','user.name=Illia Kukharishin','-c','user.email=sexykisapantera@users.noreply.github.com','commit','-qm','Portfolio category update','--',...files)
   push()
  }else if(req.url==='/category'){
   let body=''
   req.setEncoding('utf8')
   for await(const chunk of req){body+=chunk;if(body.length>1500)throw Error('Слишком длинное название')}
   const values=JSON.parse(body)
   const labels=['ru','uk','en'].map(l=>String(values[l]||'').trim().normalize())
   if(labels.some(x=>!x||x.length>40||/[<>&\x00-\x1f]/.test(x)))throw Error('Название должно содержать от 1 до 40 символов без < > &')
   const existing=categories().filter(c=>!c.deleted)
   if(labels.some((v,i)=>existing.map(c=>c.category[i]).some(x=>x.toLowerCase()===v.toLowerCase())))throw Error('Такой раздел уже существует')
   const group='custom-'+randomUUID()
   fs.writeFileSync('works.js',prefix+JSON.stringify([...works(),{group,category:labels}],null,2)+'\n')
   git('-c','user.name=Illia Kukharishin','-c','user.email=sexykisapantera@users.noreply.github.com','commit','-qm','Portfolio category '+group,'--','works.js')
   push()
   return res.end(group)
  }else if(req.url==='/order'){
   let body=''
   for await(const chunk of req){body+=chunk;if(body.length>100000)throw Error('Слишком большой список')}
   const {group,kind,before,order}=JSON.parse(body)
   const matches=x=>x.group===group&&x.kind===kind
   const current=entries().filter(matches).map(x=>x.id)
   if(!current.length||JSON.stringify(current)!==JSON.stringify(before))
    throw Error('Каталог изменился на другом устройстве. Обнови страницу и повтори.')
   if(!Array.isArray(order)||order.length!==current.length||new Set(order).size!==current.length||!order.every(id=>current.includes(id)))
    throw Error('Некорректный порядок')
   const list=works().filter(x=>!x.order||!matches(x))
   list.push({group,kind,order})
   fs.writeFileSync('works.js',prefix+JSON.stringify(list,null,2)+'\n')
   git('-c','user.name=Illia Kukharishin','-c','user.email=sexykisapantera@users.noreply.github.com','commit','-qm','Portfolio order '+group+' '+kind,'--','works.js')
   push()
  }else if(req.url==='/remove'){
   const id=Number(req.headers['x-id'])
   const item=entries().find(x=>x.id===id)
   if(!item)throw Error('Работа уже удалена')
   const {group,kind}=item
   const list=works().filter(x=>x.id!==id)
   if(id<1000)list.push({id,group,kind,removed:true})
   fs.writeFileSync('works.js',prefix+JSON.stringify(list,null,2)+'\n')
   git('-c','user.name=Illia Kukharishin','-c','user.email=sexykisapantera@users.noreply.github.com','commit','-qm','Portfolio remove '+id,'--','works.js')
   push()
  }else if(req.url==='/retry'){
   if(!/^Portfolio (upload|remove|order|content|category) /.test(git('log','-1','--format=%s')))throw Error('Нет загрузки для повтора')
   push()
  }else{
   if(!['/publish','/test-upload'].includes(req.url)||git('rev-parse','HEAD')!==git('rev-parse','origin/main'))throw Error('Проверь предыдущую публикацию')
   if(+req.headers['content-length']>300000000)throw Error('Лимит 300 МБ')
   const form=await new Request(origin,{method:'POST',body:req,headers:req.headers,duplex:'half'}).formData()
   const [group,kind,title]=['group','kind','title'].map(k=>String(form.get(k)||'').trim())
   const custom=!Object.hasOwn(catalog.baseGroups,group)
   if(!categories().some(c=>!c.deleted&&c.group===group)||!['video','image','pwa'].includes(kind)||kind==='pwa'&&!custom&&group!=='Gambling'||/[<>&]/.test(title)||title.length>80)throw Error('Проверь раздел и название')
   const list=works(),id=Date.now(),item={group,kind,title,id}
   if(form.has('upload'))dir=take(form.get('upload'),form.get('size'))
   else{
    dir=fs.mkdtempSync(os.tmpdir()+'/portfolio-')
    fs.writeFileSync(dir+'/input',new Uint8Array(await form.get('file').arrayBuffer()))
   }
   const key=randomUUID()
   job={state:'processing'}
   jobs.set(key,job)
   res.end(JSON.stringify({key}))
   const files=await prepare(dir+'/input',dir,item)
   if(req.url==='/test-upload'){
    const input=fs.readFileSync(dir+'/input')
    const hash=createHash('sha256').update(input).digest('hex')
    const output=files.find(f=>f===id+'.mp4'||f===id+'.webp')
    const size=fs.statSync(dir+'/'+output).size
    return Object.assign(job,{state:'done',message:'Проверка пройдена без публикации. Получено '+input.length+' байт. После обработки '+item.width+'×'+item.height+', '+(size/1e6).toFixed(1)+' МБ. Превью: '+(files.length-1)+'. SHA-256: '+hash})
   }
   for(const file of files)fs.copyFileSync(dir+'/'+file,'media/'+file,fs.constants.COPYFILE_EXCL)
   fs.writeFileSync('works.js',prefix+JSON.stringify([...list,item],null,2)+'\n')
   const paths=['works.js',...files.map(f=>'media/'+f)]
   git('add','--',...paths)
   git('-c','user.name=Illia Kukharishin','-c','user.email=sexykisapantera@users.noreply.github.com','commit','-qm','Portfolio upload '+id,'--',...paths)
   job.state='pushing'
   const auth=cloud?[]:['-c','credential.helper=','-c','credential.helper=!gh auth git-credential']
   await execute('git',[...auth,'-c','http.version=HTTP/1.1','-c','http.postBuffer=110000000','push','origin','main'],{timeout:300000,env:{...process.env,GIT_TERMINAL_PROMPT:'0'}})
   return Object.assign(job,{state:'done',message:'Отправлено на GitHub. Сайт обновится после сборки Pages.'})
  }
  res.end('Отправлено на GitHub. Сайт обновится после сборки Pages.')
 }catch(e){
  if(job){
   console.error('Upload failed',job.state,e.code)
   job.message=job.state==='pushing'?'Работа сохранена. Нажми «Повторить отправку» для отправки в GitHub.':e.message.startsWith('Command failed')?'Ошибка обработки файла или сохранения работы. Проверь формат и журнал сервера.':e.message
   job.state='failed'
   return
  }
  res.statusCode=400;res.end(e.message.startsWith('Command failed')?'Ошибка обработки или Git. Посмотри окно терминала. Если не прошла отправка, нажми «Повторить отправку».':e.message)}
 finally{
  if(job)for(const [key,entry] of jobs)if(entry===job)setTimeout(()=>jobs.delete(key),1800000).unref()
  busy=false;if(dir)fs.rmSync(dir,{recursive:true,force:true})}
}).listen(cloud?4174:4175,'127.0.0.1',()=>console.log(origin))
