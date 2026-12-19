const stageBox=$('#stage')
Object.assign(paths,{
 pause:'M7 5v14M17 5v14',
 loud:'M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
 silent:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
 expand:'M3 9V4h6m6 0h6v5m0 6v5h-6m-6 0H3v-5',
 shrink:'M9 3v6H3m12-6v6h6m-6 12v-6h6M9 21v-6H3',
 plus:'M17 17l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0M6 10h8M10 6v8',
 minus:'M17 17l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0M6 10h8'
})
const words={
 en:['Play','Pause','Mute','Unmute','Volume','Seek','Playback speed','Fullscreen','Exit fullscreen','Zoom in','Zoom out','Gallery'],
 uk:['Відтворити','Пауза','Вимкнути звук','Увімкнути звук','Гучність','Перемотування','Швидкість','На весь екран','Вийти з повного екрана','Збільшити','Зменшити','Галерея'],
 ru:['Воспроизвести','Пауза','Выключить звук','Включить звук','Громкость','Перемотка','Скорость','На весь экран','Выйти из полноэкранного режима','Увеличить','Уменьшить','Галерея']
}
const screenBox=$('#screen'),canvasBox=$('#canvas'),reel=$('#reel'),seek=$('#seek'),level=$('#level')
let player=null,muted=false,speed=1,vol=1,zoomed=false
function ui(selector,n,k){
 const el=$(selector)
 el.title=el.ariaLabel=words[lang][n]
 if(k)el.innerHTML=icon(k)
}
function openGallery(i){
 const card=$('#grid').children[i]?.getBoundingClientRect()
 if(card)viewer.style.setProperty('--origin', (card.left+card.width/2)+'px '+(card.top+card.height/2)+'px')
 viewer.showModal();viewer.tabIndex=-1;viewer.focus()
 ui('#level',4);ui('#seek',5);rateButton.ariaLabel=words[lang][6];ui('#reel',11)
 $('#category').textContent=group
 $('#switcher').replaceChildren()
 for(const k of Object.keys(groups[group])){
  const b=document.createElement('button')
  b.textContent=({video:copy[lang][4],image:copy[lang][5],pwa:'PWA'})[k]
  b.dataset.kind=k
  b.onclick=()=>{if(type!==k){type=k;render();buildReel(0)}}
  $('#switcher').append(b)
 }
 buildReel(i)
}
function buildReel(i){
 all('#switcher button').forEach(b=>b.setAttribute('aria-pressed',type===b.dataset.kind))
 reel.replaceChildren()
 list().forEach((id,n)=>{
  const b=document.createElement('button')
  b.title=b.ariaLabel=label(id,n)
  b.innerHTML='<img draggable="false" src="media/s'+id+'.webp'+'" alt="">'+(type==='video'?'<span>'+icon('play')+'</span>':'')
  b.onclick=()=>{if(n!==current)show(n)}
  reel.append(b)
 })
 show(i,true)
}
function clockString(s){s=Math.floor(s||0);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function updateBar(el,x){
 el.value=x
 el.style.setProperty('--pct',100*x/el.max+'%')
}
function updateTime(){
 if(!player)return
 $('#elapsed').textContent=clockString(player.currentTime)
 $('#total').textContent=clockString(player.duration||duration[list()[current]])
 updateBar(seek,player.duration?100*player.currentTime/player.duration:0)
 seek.setAttribute('aria-valuetext',$('#elapsed').textContent)
}
function sound(){
 if(!player)return
 player.muted=muted;player.volume=vol
 const off=muted||!vol
 ui('#sound',off?3:2,off?'silent':'loud')
 updateBar(level,muted?0:vol)
}
function playState(){
 if(!player)return
 ui('#toggle',player.paused?0:1,player.paused?'play':'pause')
 $('#toggle').classList.toggle('playing',!player.paused)
}
function playPause(){
 if(!player)return
 if(player.paused)player.play().catch(playState)
 else player.pause()
}
function stop(){
 speedMenu(false)
 if(player){
  player.pause();player.removeAttribute('src');player.load();player=null
 }
 screenBox.replaceChildren()
}
function imageURL(id){
 return 'media/'+(phoneView.matches?'m':'')+id+'.webp'
}
function upgradeImage(){
 const img=screenBox.querySelector('img')
 if(!img||!img.dataset.full||img.src===img.dataset.full)return
 const full=new Image()
 full.src=img.dataset.full
 full.decode().then(()=>{
  if(!zoomed||screenBox.firstElementChild!==img)return
  const x=(screenBox.scrollLeft+screenBox.clientWidth/2)/screenBox.scrollWidth
  const y=(screenBox.scrollTop+screenBox.clientHeight/2)/screenBox.scrollHeight
  full.alt=img.alt
  full.onclick=img.onclick
  measure.unobserve(img)
  img.replaceWith(full)
  measure.observe(full)
  illuminate(full,false)
  screenBox.scrollLeft=screenBox.scrollWidth*x-screenBox.clientWidth/2
  screenBox.scrollTop=screenBox.scrollHeight*y-screenBox.clientHeight/2
 }).catch(()=>{})
}
function zoom(on){
 zoomed=on;stageBox.classList.toggle("magnified",on)
 screenBox.classList.toggle('enlarged',on)
 ui('#zoom',on?10:9,on?'minus':'plus')
 if(on){
  upgradeImage()
  screenBox.scrollLeft=(screenBox.scrollWidth-screenBox.clientWidth)/2
  screenBox.scrollTop=(screenBox.scrollHeight-screenBox.clientHeight)/2
 }
}
const dimensions={"0": [864, 692], "1": [864, 864], "10": [808, 1436], "11": [864, 864], "12": [864, 864], "13": [808, 1436], "14": [808, 1436], "15": [808, 1436], "16": [808, 1436], "17": [1440, 810], "18": [1440, 810], "19": [1440, 720], "2": [808, 1010], "3": [864, 864], "4": [808, 1436], "5": [808, 1436], "6": [808, 1436], "7": [808, 1748]}
for(const item of portfolioWorks)dimensions[item.id]=[item.width,item.height]
// Cache small first frames, never the neighbouring MP4 files.
let nearby=[]
function warmNeighbours(){
 if(list().length<2||navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||''))return
 nearby=[1,-1].map(step=>{
  const id=list()[(current+step+list().length)%list().length]
  const image=new Image()
  image.fetchPriority='low'
  image.src=type==='video'?'media/f'+id+'.webp':imageURL(id)
  return image
 })
}
function frameOf(el){
 return el.tagName==='VIDEO'&&el.readyState<2?el.still:el
}
function fitVideo(){
 if(!player||document.fullscreenElement)return
 const [w,h]=dimensions[player.dataset.id]
 player.style.width=Math.min(w,screenBox.clientHeight*w/h)+'px'
 player.style.aspectRatio=w+'/'+h
}
new ResizeObserver(fitVideo).observe(screenBox)
document.addEventListener('fullscreenchange',fitVideo)
let pending=null, moving=null, lastArrow=-Infinity
const calm=matchMedia('(prefers-reduced-motion:reduce)')
const tween={duration:560,easing:'cubic-bezier(.34,.02,.2,1)'}
function cancelLoad(){
 if(!pending)return
 const m=pending
 pending=null
 m.onload=m.onloadeddata=m.onerror=null
 if(m.tagName==='VIDEO'){m.removeAttribute('src');m.load()}
}
function show(index,initial=false){
 const prior=current
 current=(index+list().length)%list().length
 cancelLoad()
 const id=list()[current],isMovie=type==='video'
 const media=pending=isMovie?document.createElement('video'):new Image()
 const dir=initial?0:Math.sign(index-prior)
 const present=async()=>{
  if(pending!==media)return
  if(moving)await moving.finished.catch(()=>{})
  if(pending!==media||!viewer.open)return
  pending=null
  commit(media,dir,initial)
 }
 if(isMovie){
  media.playsInline=true
  media.dataset.id=id
  media.still=new Image()
  media.still.fetchPriority='high'
  media.poster=media.still.src='media/f'+id+'.webp'
  media.preload='auto'
  media.src='media/'+id+'.mp4'
 }else{
  media.fetchPriority='high'
  media.src=imageURL(id)
  if(phoneView.matches){
   media.dataset.full='media/'+id+'.webp'
   media.onerror=()=>{media.onerror=null;media.src=media.dataset.full}
  }
 }
 if(!screenBox.firstElementChild){

  present()
 }else{
  player?.pause()
  media.onerror=()=>{if(pending===media){pending=null;$('#caption').textContent=({en:'Could not load media',ru:'Не удалось загрузить работу',uk:'Не вдалося завантажити роботу'})[lang]}}
  if(isMovie){
   media.onloadeddata=()=>{media.onloadeddata=null;present()}
   media.still.decode().then(present,()=>{})
   }else media.decode().then(present,()=>{
    if(media.naturalWidth)return present()
    if(pending===media&&media.dataset.full){
     media.src=media.dataset.full
     media.decode().then(present,()=>media.onerror?.())
    }
   })
 }
}
function capture(el){
 const rect=el.getBoundingClientRect(),base=stageBox.getBoundingClientRect()
 const frame=document.createElement('canvas')
 const scale=Math.min(devicePixelRatio,2)
 frame.width=Math.round(rect.width*scale)
 frame.height=Math.round(rect.height*scale)
 frame.getContext('2d').drawImage(frameOf(el),0,0,frame.width,frame.height)
 frame.className='still'
 return {frame,video:el.tagName==='VIDEO',box:{left:(rect.left-base.left)+'px',top:(rect.top-base.top)+'px',width:rect.width+'px',height:rect.height+'px'}}
}
function sideState(button){
 if(button.hidden||!button.firstElementChild)return null
 const rect=button.getBoundingClientRect(),base=stageBox.getBoundingClientRect()
 return {filter:getComputedStyle(button.firstElementChild).filter,img:button.firstElementChild.cloneNode(),box:{
  left:rect.left-base.left+'px',top:rect.top-base.top+'px',
  width:rect.width+'px',height:rect.height+'px'
 }}
}
function transition(old,media,direction){
 const next=capture(media),dir=direction||1
 const entering=dir>0?1:0,leaving=1-entering
 const from=old.sides[entering],outside=old.sides[leaving]
 const target=sideState(sides[leaving]),edge=sideState(sides[entering])
 const width=stageBox.clientWidth
 const off=(box,sign)=>({...box,left:(sign>0?width+30:-parseFloat(box.width)-30)+'px'})
 const layers=[]
 const dim=getComputedStyle(stageBox).getPropertyValue('--preview-filter').trim(),sharp='blur(0px) brightness(1) saturate(1)'
 // Fit once at each endpoint. Interpolate one uniform scale, not two changing crops.
 function fitTrack(content,start,end,source=content){
  const w=source.naturalWidth||source.width||parseFloat(start.width)
  const h=source.naturalHeight||source.height||parseFloat(start.height)
  const fit=box=>Math.max(parseFloat(box.width)/w,parseFloat(box.height)/h)
  const first=fit(start),last=fit(end),base=Math.max(first,last)
  content.style.width=w*base+'px'
  content.style.height=h*base+'px'
  const transform=k=>'translate(-50%,-50%) scale('+(k/base)+')'
  return [transform(first),transform(last)]
 }
 function travel(content,start,end,filterA,filterB,side){
  const layer=document.createElement('div')
  layer.className='slide-card'
  if(side!==null){
   layer.classList.add(side===0?'before':'after')
   const edgeStyle={opacity:.7}
   const centerStyle={opacity:1}
   layer.animate([filterA===sharp?centerStyle:edgeStyle,filterB===sharp?centerStyle:edgeStyle],{...tween,fill:'both'})
  }
  layer.append(content)
  stageBox.append(layer)
  layers.push(layer)
  const [a,b]=fitTrack(content,start,end)
  content.animate([{transform:a,filter:filterA},{transform:b,filter:filterB}],{...tween,fill:'both'})
  return layer.animate([start,end],{...tween,fill:'both'})
 }
 media.style.visibility='hidden'
 for(const b of sides)b.style.visibility='hidden'
 // Match the gap at both endpoints so adjacent cards cannot overlap mid-slide.
 function beyond(box,anchor,sign,center){
  if(!anchor)return off(box,sign)
  const adjacent=anchor.box
  const gap=sign>0?parseFloat(adjacent.left)-parseFloat(center.left)-parseFloat(center.width):
    parseFloat(center.left)-parseFloat(adjacent.left)-parseFloat(adjacent.width)
  const x=parseFloat(adjacent.left)+(sign>0?parseFloat(adjacent.width)+gap:-parseFloat(box.width)-gap)
  return {...box,left:(sign>0?Math.max(x,width):Math.min(x,-parseFloat(box.width)))+'px'}
 }
 if(outside)travel(outside.img,outside.box,beyond(outside.box,target,-dir,next.box),outside.filter,dim,leaving)
 if(edge)travel(edge.img,beyond(edge.box,from,dir,old.box),edge.box,dim,dim,entering)
 const inBox=from?.box||off(next.box,dir)
 const outBox=target?.box||off(old.box,-dir)
 travel(old.frame,old.box,outBox,sharp,target?dim:sharp,target?leaving:null)
 const outLayer=layers.at(-1)
 const animation=moving=travel(next.frame,inBox,next.box,from?from.filter:sharp,sharp,from?entering:null)
 const inLayer=layers.at(-1)
 // At the edges, match the actual thumbnail even when its video poster is from another time.
 function edgePoster(layer,img,arriving){
  layer.append(img)
  const [a,b]=arriving?fitTrack(img,inBox,next.box,next.frame):fitTrack(img,old.box,outBox,old.frame)
  img.animate([{transform:a},{transform:b}],{...tween,fill:'both'})
  img.style.filter=arriving?from.filter:dim
  img.animate(arriving?[{opacity:1},{opacity:0,offset:.33},{opacity:0}]:
   [{opacity:0},{opacity:0,offset:.67},{opacity:1}],{...tween,fill:'both'})
 }
 if(from&&next.video)edgePoster(inLayer,from.img,true)
 if(target&&old.video)edgePoster(outLayer,target.img,false)
 const done=()=>{
  layers.forEach(el=>el.remove())
  media.style.visibility=''
  for(const b of sides)b.style.visibility=''
  if(moving===animation)moving=null
  if(media===player&&viewer.open&&!pending&&media.paused)media.play().catch(playState)
 }
 animation.finished.then(done,done)
}
function commit(media,dir,initial){
 const previous=screenBox.firstElementChild
 const smooth=previous&&!calm.matches&&!zoomed&&!document.fullscreenElement
 const old=smooth&&(player?player.readyState>=2||player.still.naturalWidth:previous.naturalWidth)?capture(previous):null
 if(old)old.sides=sides.map(sideState)
 const bar=$('#transport')
 const barTop=bar.hidden?null:bar.getBoundingClientRect().top
 stop();zoom(false)
 const id=list()[current],video=type==='video',title=label(id,current)
 $('#transport').hidden=!video
 $('#zoom').hidden=video
 $('#prev').hidden=$('#next').hidden=list().length===1
 viewer.classList.toggle('movies',video)
 $('#caption').innerHTML='<strong>'+title+'</strong><span>'+String(current+1).padStart(2,'0')+' / '+list().length+'</span>'
 for(const b of reel.children)b.setAttribute('aria-current',b===reel.children[current])
 const active=reel.children[current]
 reel.scrollTo({left:active.offsetLeft-(reel.clientWidth-active.offsetWidth)/2,behavior:initial||matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
 if(video){
  const v=player=media
  const [w,h]=dimensions[id];canvasBox.style.setProperty('--ratio',h/w)
  v.onloadedmetadata=()=>{if(v===player){canvasBox.style.setProperty('--ratio',v.videoHeight/v.videoWidth);updateTime()}};v.ontimeupdate=updateTime
  v.onpause=v.onplay=v.onended=playState
  v.onclick=()=>{viewer.focus();playPause()}
  screenBox.append(v);fitVideo()
  v.playbackRate=speed
  updateTime();sound();playState();fullscreenIcon()
  if(!old)v.play().catch(playState)
 }else{
  const img=media
  img.alt=title
  img.onclick=()=>zoom(!zoomed)
  screenBox.append(img)
 }
 carousel(dir,!!old)
 warmNeighbours()
 if(old){
  if(!bar.hidden&&barTop!==null)bar.animate([{translate:'0 '+(barTop-bar.getBoundingClientRect().top)+'px'},{translate:'0 0'}],tween)
  transition(old,media,dir)
 }
}
$('#zoom').onclick=()=>zoom(!zoomed)
$('#toggle').onclick=playPause
$('#sound').onclick=()=>{muted=!muted;if(!vol){vol=1;muted=false}sound()}
level.oninput=()=>{vol=+level.value;muted=false;sound()}
seek.oninput=()=>{if(player?.duration){player.currentTime=seek.value/100*player.duration;updateTime()}}
const rateBox=$('#speedBox'),rateButton=$('#rate'),rates=$('#rates')
let rateTimer
function speedMenu(open){
 clearTimeout(rateTimer)
 rates.hidden=!open
 rateButton.setAttribute('aria-expanded',String(open))
}
for(const value of [0.5,1,1.25,1.5,2]){
 const b=document.createElement('button')
 b.textContent=value+'×'
 b.setAttribute('aria-pressed',value===speed)
 b.onclick=()=>{
  speed=value
  if(player)player.playbackRate=value
  rateButton.textContent=b.textContent
  for(const item of rates.children)item.setAttribute('aria-pressed',item===b)
  rateButton.focus({preventScroll:true})
  speedMenu(false)
 }
 rates.append(b)
}
rateBox.onpointerenter=e=>{if(e.pointerType==='mouse')speedMenu(true)}
rateBox.onpointerleave=e=>{
 if(e.pointerType==='mouse')rateTimer=setTimeout(()=>speedMenu(false),160)
}
rateButton.onclick=e=>speedMenu(e.pointerType==='mouse'||rates.hidden)
viewer.addEventListener('pointerdown',e=>{if(!rateBox.contains(e.target))speedMenu(false)})
rateBox.onfocusout=e=>{if(!rateBox.contains(e.relatedTarget))speedMenu(false)}
rateBox.onkeydown=e=>{
 if(!['ArrowDown','ArrowUp'].includes(e.key))return
 e.preventDefault()
 speedMenu(true)
 const items=[...rates.children],i=items.indexOf(e.target)
 items[i<0?items.indexOf(rates.querySelector('[aria-pressed=true]')):(i+(e.key==='ArrowUp'?-1:1)+items.length)%items.length].focus()
}
function fullscreenIcon(){
 const full=!!document.fullscreenElement
 ui('#full',full?8:7,full?'shrink':'expand')
}
document.addEventListener('fullscreenchange',fullscreenIcon)
$('#full').onclick=async()=>{
 if(document.fullscreenElement)return document.exitFullscreen()
 try{await canvasBox.requestFullscreen()}catch{player?.webkitEnterFullscreen?.()}
}
viewer.onclose=()=>{nearby=[];cancelLoad();moving?.cancel();stop();reel.replaceChildren()}
viewer.onkeydown=e=>{
 if(e.key==='Escape'&&!rates.hidden){e.preventDefault();speedMenu(false);rateButton.focus();return}
 if(e.target.tagName==='INPUT')return
 if(e.key==='Escape'&&zoomed){e.preventDefault();zoom(false);return}
 if(e.code==='Space'&&player&&e.target.tagName!=='BUTTON'){e.preventDefault();playPause()}
 if(e.key.toLowerCase()==='m'&&player)$('#sound').click()
 if(e.key.toLowerCase()==='f'&&player)$('#full').click()
 if(list().length>1&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault()
  const now=performance.now()
  if(pending||moving||(e.repeat&&now-lastArrow<330))return
  lastArrow=now
  show(current+(e.key==='ArrowLeft'?-1:1))
  if(reel.contains(e.target))reel.children[current].focus({preventScroll:true})
 }
}
reel.onwheel=e=>{if(reel.scrollWidth>reel.clientWidth&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();reel.scrollLeft+=e.deltaY}}
let start
stageBox.ontouchstart=e=>{start=e.target.closest('#transport')?null:e.touches[0]}
stageBox.ontouchend=e=>{
 const t=e.changedTouches[0]
 if(!start||zoomed||list().length===1)return
 const dx=t.clientX-start.clientX
 if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(t.clientY-start.clientY)*1.5){if(e.cancelable)e.preventDefault();show(current+(dx<0?1:-1))}
}
function startDemo(){if(['#player','#photos'].includes(location.hash)){
 type=location.hash==='#player'?'video':'image'
 render();muted=true;if(list().length)openGallery(type==='video'?1:0)
}

}


const sides=[-1,1].map(dir=>{
 const b=document.createElement('button')
 b.className='neighbor '+(dir<0?'before':'after')
 b.tabIndex=-1
 b.onclick=()=>show(current+dir)
 stageBox.append(b)
 return b
})
const halo=document.createElement('canvas')
halo.width=halo.height=40
halo.setAttribute('aria-hidden','true')
halo.className='halo'
viewer.prepend(halo)
const glowContext=halo.getContext('2d')
const tint=document.createElement('canvas')
tint.width=tint.height=40
const paint=tint.getContext('2d')
const falloff=glowContext.createRadialGradient(20,20,3,20,20,20)
falloff.addColorStop(0,'#fff')
falloff.addColorStop(.5,'#ffffffbf')
falloff.addColorStop(1,'#ffffff00')
let lightFrame
function illuminate(media,smooth){
 cancelAnimationFrame(lightFrame)
 let first=true
 function sample(){
  if(media!==screenBox.firstElementChild||!viewer.open)return
  if(media.tagName==='VIDEO' ? media.readyState<2&&!media.still.naturalWidth : !media.naturalWidth)return
  cancelAnimationFrame(lightFrame)
  const duration=calm.matches||(!smooth&&first)?0:first?tween.duration:280
  first=false
  const previous=document.createElement('canvas')
  previous.width=previous.height=40
  previous.getContext('2d').drawImage(tint,0,0)
  const start=performance.now()
  function draw(now){
   if(media!==screenBox.firstElementChild||!viewer.open)return
   const t=duration?Math.min(1,Math.max(0,(now-start)/duration)):1
   paint.globalAlpha=1
   paint.drawImage(previous,0,0)
   paint.globalAlpha=t*t*(3-2*t)
   paint.drawImage(frameOf(media),0,0,40,40)
   glowContext.globalCompositeOperation='copy'
   glowContext.drawImage(tint,0,0)
   glowContext.globalCompositeOperation='destination-in'
   glowContext.fillStyle=falloff
   glowContext.fillRect(0,0,40,40)
   if(t<1)lightFrame=requestAnimationFrame(draw)
  }
  draw(start)
 }
 if(media.tagName==='VIDEO'){
  media.addEventListener('loadeddata',sample)
  media.addEventListener('seeked',sample)
  if(!calm.matches)media.addEventListener('timeupdate',()=>{if(!moving&&!pending)sample()})
 }else media.addEventListener('load',sample)
 sample()
}
function alignSides(){
 const focus=screenBox.firstElementChild
 if(!focus||!viewer.open||zoomed||document.fullscreenElement)return
 const width=focus.offsetWidth,height=focus.offsetHeight
 if(!width||!height)return

 stageBox.style.setProperty('--half',width/2+'px')
 stageBox.style.setProperty('--middle',screenBox.getBoundingClientRect().top-stageBox.getBoundingClientRect().top+screenBox.offsetHeight/2+'px')
 stageBox.style.setProperty('--sideHeight',Math.round(height*.581)+'px')
}
const measure=new ResizeObserver(alignSides)
function carousel(dir,smooth){

 measure.disconnect()
 const enabled=type!=='pwa'&&list().length>1
 stageBox.classList.toggle('carousel',enabled)
 sides.forEach((b,i)=>{
  b.hidden=!enabled
  b.replaceChildren()
  if(!enabled)return
  const n=(current+(i?1:-1)+list().length)%list().length
  const id=list()[n]
  b.ariaLabel=copy[lang][i?10:9]+' · '+label(id,n)
  b.innerHTML='<img draggable="false" alt="" src="'+(phoneView.matches?'media/s'+id+'.webp':tileURL(id,type))+'">'
 })
 const focus=screenBox.firstElementChild
 illuminate(focus,smooth)
 measure.observe(focus);measure.observe(stageBox);measure.observe(screenBox)
 alignSides()
}
startDemo()

