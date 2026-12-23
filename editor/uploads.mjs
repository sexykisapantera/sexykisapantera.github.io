import fs from 'node:fs'
import os from 'node:os'
import {randomUUID} from 'node:crypto'

const pending=new Map()
function discard(id){
 const entry=pending.get(id)
 if(!entry)return
 pending.delete(id)
 clearTimeout(entry.timer)
 fs.rmSync(entry.dir,{recursive:true,force:true})
}
export async function receive(req,res){
 if(req.url==='/upload-start'){
  if(pending.size>=6)throw Error('Слишком много незавершённых загрузок. Повтори позже.')
  const id=randomUUID(),dir=fs.mkdtempSync(os.tmpdir()+'/portfolio-upload-')
  const timer=setTimeout(()=>discard(id),15*60000)
  timer.unref()
  pending.set(id,{dir,timer,size:0})
  return res.end(id)
 }
 const [id,offset]=String(req.headers['x-id']).split(':')
 const entry=pending.get(id)
 if(!entry||entry.size!==Number(offset))throw Error('Загрузка прервана. Выбери файл заново.')
 const chunks=[]
 let size=0
 for await(const chunk of req){
  size+=chunk.length
  if(size>4*1024*1024||entry.size+size>300000000)throw Error('Превышен лимит загрузки')
  chunks.push(chunk)
 }
 if(!size)throw Error('Пустая часть файла')
 fs.appendFileSync(entry.dir+'/input',Buffer.concat(chunks))
 entry.size+=size
 entry.timer.refresh()
 res.end(String(entry.size))
}
export function take(id,size){
 const entry=pending.get(id)
 if(!entry||!entry.size||entry.size!==Number(size))throw Error('Файл получен не полностью. Повтори загрузку.')
 pending.delete(id)
 clearTimeout(entry.timer)
 return entry.dir
}
