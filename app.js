const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s)
const paths={
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20',
 down:'M6 9l6 6 6-6',arrow:'M5 19 19 5M6 5h13v13',close:'M5 5l14 14M19 5 5 19',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
 moon:'M21 14A10 10 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z',
 left:'M21 12H3m7-7-7 7 7 7',right:'M3 12h18m-7-7 7 7-7 7',
 video:'M4 5h10q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM16 10l6-4v12l-6-4',
 pwa:'M6 4q0-2 2-2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2ZM11 18h2',
 image:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM3 18l5-5 4 4 5-6 4 4M11 8a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 play:'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z'
}
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'}
all('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const {copy,bios,companies,schools,identity}=content
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const customLabels=new Map()
const category=key=>customLabels.get(key)?.[['ru','uk','en'].indexOf(lang)]??content.labels[lang][['Gambling','Health','SMM'].indexOf(key)]
const [brand,copyright,email,telegram,tgUrl,linkedin,inUrl,alt,pageTitle,description]=identity
document.title=pageTitle
$('meta[name=description]').content=description
$('.brand span').textContent=brand
all('.brand img,.vtop img').forEach(img=>img.alt=alt)
$('footer span').textContent=copyright
$('footer a').textContent=email
$('footer a').href='mailto:'+email
all('#info a').forEach((link,i)=>{
 link.href=['mailto:'+email,tgUrl,inUrl][i]
 link.firstChild.textContent=[email,telegram,linkedin][i]
})
all('#lang button').forEach(b=>b.textContent=content.labels[b.lang][4])
$('.vtop img').src=content.images.darkLogo
if(content.images.hero!=='symbol-large.webp'){
 $('.art source').remove()
 $('.art img').src=content.images.hero
}
const bg=$('.gothic-background')
bg.poster=content.background[1]
bg.src=content.background[0]
document.documentElement.style.setProperty('--still','url("'+bg.poster+'")')
const groups=structuredClone(baseGroups)
const duration=[22,37,21,33,25,30,19,21,20,15,24,23,15,24,22,15,34,34,33,10]
const uploads=new Map()
for(const item of portfolioWorks){
 const {id,group,kind,title,seconds}=item
 if(item.category){
  customLabels.set(group,item.category)
  groups[group]={video:[],image:[],pwa:[]}
  continue
 }
 if(item.order){
  groups[group][kind].sort((a,b)=>item.order.indexOf(a)-item.order.indexOf(b))
  continue
 }
 if(item.removed){
  groups[group][kind]=groups[group][kind].filter(n=>n!==id)
  continue
 }
 uploads.set(id,item)
 groups[group][kind].unshift(id)
 names[id]=title
 duration[id]=seconds
}
for(const key of customLabels.keys()){
 for(const kind of Object.keys(groups[key]))if(!groups[key][kind].length)delete groups[key][kind]
 if(!Object.keys(groups[key]).length)delete groups[key]
}
const layout=content.categoryLayout||{order:[],deleted:[]}
const visibleGroups=[...new Set([...layout.order,...Object.keys(groups)])].filter(k=>Object.hasOwn(groups,k)&&!layout.deleted.includes(k))
function pref(k,v){try{if(v)return localStorage.setItem(k,v);return localStorage.getItem(k)}catch{}}
let lang=pref('lang')||'en',light=pref('theme')==='light',group=visibleGroups[0],type=Object.keys(groups[group]||{}).find(k=>groups[group][k].length)||'video',current=0
const destination=new URLSearchParams(location.search)
if(visibleGroups.includes(destination.get('group'))&&Object.hasOwn(groups[destination.get('group')],destination.get('kind'))){
 group=destination.get('group');type=destination.get('kind')
}
const phoneView=matchMedia('(max-width: 760px), (max-height: 540px) and (pointer:coarse)')
function tileURL(id,kind){
 return 'media/'+(phoneView.matches&&kind!=='pwa'?'c':'t')+id+'.webp'
}
const viewer=$('#viewer'),info=$('#info'),grid=$('#grid')
function theme(){
 document.documentElement.classList.toggle('light',light)
 $('.brand img').src=$('link[rel=icon]').href=light?content.images.lightLogo:content.images.darkLogo
 $('#theme').innerHTML=icon(light?'moon':'sun')
 $('#theme').ariaLabel=copy[lang][light?7:6]
}
function list(){return groups[group]?.[type]||[]}
function label(id,i){return content.titles[id]||names[id]||category(group)+' · '+(type==='pwa'?content.labels[lang][3]:copy[lang][5])+' '+String(i+1).padStart(2,'0')}
function controls(selector,items,selected,format,change){
 const box=$(selector)
 box.replaceChildren()
 for(const key of items){
  const btn=document.createElement('button')
  btn.innerHTML=format(key)
  btn.setAttribute('aria-pressed',key===selected)
  btn.onclick=()=>{change(key);render();box.children[items.indexOf(key)].focus({preventScroll:true})}
  box.append(btn)
 }
}
function render(){
 const c=copy[lang]
 document.documentElement.lang=lang
 renderBio()
 all('#lang button').forEach(b=>b.setAttribute('aria-pressed',b.lang===lang))
 $('#locale b').textContent=lang==='uk'?'UA':lang.toUpperCase()
 $('h1').innerHTML=esc(c[0])+'<br><span>'+esc(c[1])+'</span>'
 $('.intro p').textContent=c[2]
 $('#contact span').textContent=$('#reach').textContent=c[3]
 all('.close').forEach(btn=>btn.ariaLabel=c[8])
 $('#prev').ariaLabel=c[9];$('#next').ariaLabel=c[10]
 theme()
 controls('nav',visibleGroups,group,k=>esc(category(k))+'<small>'+Object.values(groups[k]).flat().length+'</small>',k=>{group=k;if(!groups[k][type]?.length)type=Object.keys(groups[k]).find(t=>groups[k][t].length)||'video'})
 controls('#types',Object.keys(groups[group]||{}),type,k=>icon(k)+esc(({video:c[4],image:c[5],pwa:content.labels[lang][3]})[k]),k=>type=k)
 grid.className=type
 grid.replaceChildren()
 list().forEach((id,i)=>{
  const btn=document.createElement('button'),video=type==='video'
  btn.innerHTML='<div class="poster"><img loading="'+(i<4?'eager':'lazy')+'" decoding="async" src="'+tileURL(id,type)+'" alt="">'+(video?'<i>'+icon('play')+'</i><time>'+Math.floor(duration[id]/60)+':'+String(duration[id]%60).padStart(2,'0')+'</time>':'')+'</div><span>'+esc(label(id,i))+icon('arrow')+'</span>'
  btn.onclick=()=>{openGallery(i)}
  if(type==='pwa'&&uploads.has(id)){
   const {width,height}=uploads.get(id)
   btn.firstElementChild.style.setProperty('--ratio',String(width/height))
  }
  grid.append(btn)
 })
}
$('#theme').onclick=()=>{light=!light;pref('theme',light?'light':'dark');theme()}
$('#contact').onclick=()=>info.showModal()
$('#prev').onclick=()=>show(current-1)
$('#next').onclick=()=>show(current+1)
all('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close()
 d.onclick=e=>{if(e.target===d)d.close()}
})

function sample(name,i){
 i=Object.keys(baseGroups).indexOf(name)
 const ids=groups[name].video||[]
 const id=ids.includes([12,13,19][i])?[12,13,19][i]:ids[0]??groups[name].image?.[0]??groups[name].pwa?.[0]
 return id===undefined?'':'<img alt="" src="media/s'+id+'.webp">'
}
function profile(t){
 const sets=content.skills.map(line=>line.split(',').map(x=>esc(x.trim())).filter(Boolean))
 sets[3].push(...[t[19],t[20]].filter(Boolean))
 const school=schools.map(esc)
 return `<aside><h2>${t[2]}</h2><p>${t[3]}</p><p>${t[10]}</p></aside>
 <div class="details">
 <h3>${t[11]}</h3>
 ${sets.map((tools,i)=>`<h4>${t[12+i]}</h4><div class="skills">${tools.map(x=>'<span>'+x+'</span>').join('')}</div>`).join('')}
 <h3>${t[16]}</h3>
 <div class="school"><strong>${school[0]} <small>${school[1]}</small></strong>${t[17]}</div>
 <div class="school"><strong>${school[2]}</strong>${t[18]}</div>
 <h3>${t[21]}</h3>
 <div class="samples">${visibleGroups.map((name,i)=>`<a href="#portfolio" data-group="${name}">${sample(name,i)}${esc(category(name))} ${icon('arrow')}</a>`).join('')}</div>
 </div>`
}

function renderBio(){
 const bio=location.hash==='#bio',t=bios[lang]
 all('.views a').forEach((a,i)=>{
  a.textContent=t[i]
  a.setAttribute('aria-current',Boolean(i)===bio?'page':'false')
 })
 $('#history').hidden=!bio
 $('.intro').hidden=$('#gallery').hidden=bio
 if(!bio)return
 $('#history').innerHTML=profile(t.map(esc))+'<div class="career">'+companies.map(([name,url,jobs],i)=>
 '<article><a href="'+esc(url)+'" target="_blank" rel="noopener"><img src="'+esc(content.images["company"+i])+'" alt="">'+esc(name)+icon('arrow')+'</a>'+
 jobs.map(([role,start,end],j)=>{const n=[[6,7],[8],[9],[22]][i][j];return '<section><div class="dates">'+esc(start)+' — '+esc(end)+(i===0?' · '+esc(t[n-2]):'')+'</div><h3>'+esc(role)+'</h3>'+(t[n]?'<p>'+esc(t[n])+'</p>':'')+'</section>'}).join('')+'</article>').join('')+'</div>'
}
$('#history').addEventListener('click',e=>{
 const link=e.target.closest('[data-group]')
 if(!link||e.ctrlKey||e.metaKey||e.shiftKey)return
 e.preventDefault();location.hash='portfolio';group=link.dataset.group
 type=Object.keys(groups[group]).find(k=>groups[group][k].length)||'video'
 render()
})
addEventListener('hashchange',()=>{renderBio();scrollTo(0,0)})
const trigger=$('#locale'),menu=$('#lang')
function toggleLang(open){
 menu.hidden=!open
 trigger.setAttribute('aria-expanded',open)
}
trigger.onclick=()=>toggleLang(menu.hidden)
all('#lang button').forEach(b=>b.onclick=()=>{
 lang=b.lang;pref('lang',lang);toggleLang(false);render();trigger.focus()
})
document.addEventListener('click',e=>{if(!e.target.closest('.languages'))toggleLang(false)})
$('.languages').onfocusout=e=>{if(!e.currentTarget.contains(e.relatedTarget))toggleLang(false)}
$('.languages').onkeydown=e=>{
 if(e.key==='Escape'){toggleLang(false);trigger.focus()}
 if(['ArrowUp','ArrowDown'].includes(e.key)){
  e.preventDefault();toggleLang(true)
  const options=[...menu.children],index=options.indexOf(e.target)
  options[index<0?options.findIndex(b=>b.lang===lang):(index+(e.key==='ArrowUp'?2:1))%3].focus()
 }
}
render()





phoneView.addEventListener('change',()=>{
 grid.querySelectorAll('.poster img').forEach((img,i)=>img.src=tileURL(list()[i],type))
})
