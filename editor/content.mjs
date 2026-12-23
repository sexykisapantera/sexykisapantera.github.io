import fs from 'node:fs'
import {createHash,randomUUID} from 'node:crypto'
const prefix='const content = '
export function settings(){
 const source=fs.readFileSync('content.js','utf8')
 return {data:JSON.parse(source.slice(prefix.length)),revision:createHash('sha256').update(source).digest('hex')}
}
function validate(value,base){
 if(typeof base==='string'){
  if(typeof value!=='string'||value.length>5000)throw Error('Проверь длину текста')
  return
 }
 if(!value||typeof value!=='object'||Array.isArray(value)!==Array.isArray(base)||Object.keys(value).length!==Object.keys(base).length)throw Error('Структура настроек изменилась. Обнови страницу.')
 for(const key of Object.keys(base))validate(value[key],base[key])
}
export async function update(req,dir,run,git){
 if(+req.headers['content-length']>300000000)throw Error('Лимит 300 МБ')
 const form=await new Request('http://localhost',{method:'POST',body:req,headers:req.headers,duplex:'half'}).formData()
 const {data:old,revision}=settings()
 if(form.get('revision')!==revision)throw Error('Настройки уже изменились. Обнови страницу, чтобы не затереть чужие правки.')
 const data=JSON.parse(form.get('data'))
 data.background=old.background
 data.images=old.images
 if(old.categoryLayout)data.categoryLayout=old.categoryLayout
 validate({...data,titles:{}},{...old,titles:{}})
 if(!data.titles||Array.isArray(data.titles)||typeof data.titles!=='object'||Object.entries(data.titles).some(([k,v])=>!/^\d+$/.test(k)||typeof v!=='string'||v.length>100))throw Error('Проверь подписи работ')
 for(const link of [data.identity[4],data.identity[6],...data.companies.map(c=>c[1])]){
  if(!/^https:\/\/[^\s]+$/i.test(link)||!URL.canParse(link))throw Error('Для ссылок укажи полный адрес с https://')
 }
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.identity[2]))throw Error('Проверь адрес почты')
 const paths=[]
 const stage=path=>{paths.push(path);return dir+'/'+path.split('/').pop()}
 const id=randomUUID()
 const ff=(input,...args)=>run('ffmpeg','-v','error','-y','-protocol_whitelist','file','-i',input,...args)
 for(const key of ['background',...Object.keys(old.images)]){
  const file=form.get(key)
  if(!file?.size)continue
  const input=dir+'/source'
  fs.writeFileSync(input,new Uint8Array(await file.arrayBuffer()))
  if(key==='background'){
   const video='assets/bg-'+id+'.mp4',poster='assets/bg-'+id+'.jpg'
   const movie=stage(video)
   ff(input,'-map','0:v:0','-an','-vf','scale=min(1920\\,iw):min(1920\\,ih):force_original_aspect_ratio=decrease:force_divisible_by=2','-c:v','libx264','-pix_fmt','yuv420p','-crf','20','-preset','veryfast','-movflags','+faststart',movie)
   if(fs.statSync(movie).size>99000000)throw Error('Фон после сжатия больше 99 МБ. Сократи ролик.')
   if(+run('ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',movie)<0.2)throw Error('Для фона нужен видеоролик')
   ff(movie,'-frames:v','1','-q:v','2',stage(poster))
   data.background=[video,poster]
  }else{
   const path='assets/'+key+'-'+id+'.webp'
   ff(input,'-frames:v','1','-vf','scale=1200:1200:force_original_aspect_ratio=decrease',dir+'/image.png')
   run('cwebp','-quiet','-q','92',dir+'/image.png','-o',stage(path))
   data.images[key]=path
  }
 }
 const source=prefix+JSON.stringify(data,null,2)+'\n'
 if(source===fs.readFileSync('content.js','utf8'))throw Error('Нет изменений для публикации')
 for(const path of paths)fs.copyFileSync(dir+'/'+path.split('/').pop(),path,fs.constants.COPYFILE_EXCL)
 fs.writeFileSync('content.js',source)
 paths.push('content.js')
 git('add','--',...paths)
 git('-c','user.name=Illia Kukharishin','-c','user.email=sexykisapantera@users.noreply.github.com','commit','-qm','Portfolio content '+id,'--',...paths)
}
