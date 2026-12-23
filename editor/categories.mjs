const languages=['ru','uk','en']
export function categoryList(data,base,works){
 const {order=[],deleted=[]}=data.categoryLayout||{}
 const all=Object.keys(base).map((group,i)=>({group,category:languages.map(l=>data.labels[l][i])}))
 all.push(...works.filter(x=>x.category))
 const rank=c=>order.includes(c.group)?order.indexOf(c.group):order.length
 return all.sort((a,b)=>rank(a)-rank(b)).map(({group,category})=>({group,category,deleted:deleted.includes(group)}))
}

export function editCategories(data,base,works,{before,after}){
 const current=categoryList(data,base,works)
 if(JSON.stringify(before)!==JSON.stringify(current))throw Error('Категории уже изменились. Обнови страницу.')
 if(!Array.isArray(after)||after.length!==current.length||new Set(after.map(c=>c.group)).size!==current.length)
  throw Error('Проверь порядок категорий')
 const seen=languages.map(()=>new Set())
 for(const c of after){
  if(!current.some(x=>x.group===c.group)||typeof c.deleted!=='boolean'||!Array.isArray(c.category)||c.category.length!==3)
   throw Error('Проверь категорию')
  const idx=Object.keys(base).indexOf(c.group)
  const labels=languages.map((l,i)=>{
   const name=typeof c.category[i]==='string'?c.category[i].trim().normalize():''
   if(!name||name.length>40||/[<>&\x00-\x1f]/.test(name))throw Error('Заполни все названия, до 40 символов без < > &')
   if(!c.deleted&&seen[i].has(name.toLowerCase()))throw Error('Названия категорий должны отличаться')
   if(!c.deleted)seen[i].add(name.toLowerCase())
   if(idx>=0)data.labels[l][idx]=name
   return name
  })
  if(idx<0)works.find(x=>x.category&&x.group===c.group).category=labels
 }
 if(!after.some(c=>!c.deleted))throw Error('Оставь хотя бы одну категорию')
 data.categoryLayout={order:after.map(c=>c.group),deleted:after.filter(c=>c.deleted).map(c=>c.group)}
}
