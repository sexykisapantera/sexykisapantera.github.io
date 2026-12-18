const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s)
const paths={
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20',
 down:'M6 9l6 6 6-6',arrow:'M5 19 19 5M6 5h13v13',close:'M5 5l14 14M19 5 5 19',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
 moon:'M21 14A10 10 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z',
 left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
 video:'M4 5h10q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM16 10l6-4v12l-6-4',
 pwa:'M6 4q0-2 2-2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2ZM11 18h2',
 image:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM3 18l5-5 4 4 5-6 4 4M11 8a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 play:'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z'
}
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'}
all('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const copy={
 en:['Performance','Motion Designer','Video ads, PWA design and static creatives.','Get in touch','Videos','Images','Light theme','Dark theme','Close','Previous','Next'],
 uk:['Моушн-дизайнер','для реклами','Відеореклама, дизайн PWA та статичні креативи.','Зв’язатися','Відео','Зображення','Світла тема','Темна тема','Закрити','Назад','Далі'],
 ru:['Моушн-дизайнер','для рекламы','Видеореклама, дизайн PWA и статичные креативы.','Связаться','Видео','Изображения','Светлая тема','Тёмная тема','Закрыть','Назад','Далее']
}
const seq=(from,n)=>Array.from({length:n},(_,i)=>from+i)
const groups={
 Gambling:{video:[1,12,2,3,0,6,4,11,10,7,5],pwa:seq(34,8),image:[25,23,31,27,22,24,26,29,30,32,33,28,20,21]},
 Health:{video:seq(13,6),image:seq(42,10)},
 SMM:{video:[19],image:seq(52,7)}
}
const names=['Sweet Bonanza','3D Slots','Book of Ra','Chicken Eraser','Christmas Chicken','Christmas Plinko','Coin Volcano','Jerry Run',null,null,'Plinko Retrowave','Roulette','Sweet Bonanza Wheel','Chaos Inside','On the Outside','Intelligence Types','Social Anxiety','Mindset','Brain Puzzle','SEXYKISAPANTERA']
const duration=[22,37,21,33,25,30,19,21,20,15,24,23,15,24,22,15,34,34,33,10]
function pref(k,v){try{if(v)return localStorage.setItem(k,v);return localStorage.getItem(k)}catch{}}
let lang=pref('lang')||'en',light=pref('theme')==='light',group='Gambling',type='video',current=0
const viewer=$('#viewer'),info=$('#info'),grid=$('#grid')
function theme(){
 document.documentElement.classList.toggle('light',light)
 $('.brand img').src=$('link[rel=icon]').href=light?'black.png':'white.png'
 $('#theme').innerHTML=icon(light?'moon':'sun')
 $('#theme').ariaLabel=copy[lang][light?7:6]
}
function list(){return groups[group][type]}
function label(id,i){return names[id]||group+' · '+(type==='pwa'?'PWA':copy[lang][5])+' '+String(i+1).padStart(2,'0')}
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
 $('h1').innerHTML=c[0]+'<br><span>'+c[1]+'</span>'
 $('.intro p').textContent=c[2]
 $('#contact span').textContent=$('#reach').textContent=c[3]
 all('.close').forEach(btn=>btn.ariaLabel=c[8])
 $('#prev').ariaLabel=c[9];$('#next').ariaLabel=c[10]
 theme()
 controls('nav',Object.keys(groups),group,k=>k+'<small>'+Object.values(groups[k]).flat().length+'</small>',k=>{group=k;if(!groups[k][type])type='video'})
 controls('#types',Object.keys(groups[group]),type,k=>icon(k)+({video:c[4],image:c[5],pwa:'PWA'})[k],k=>type=k)
 grid.className=type
 grid.replaceChildren()
 list().forEach((id,i)=>{
  const btn=document.createElement('button'),video=type==='video'
  btn.innerHTML='<div class="poster"><img loading="'+(i<4?'eager':'lazy')+'" src="media/t'+id+(video?'.jpg':'.webp')+'" alt="">'+(video?'<i>'+icon('play')+'</i><time>0:'+duration[id]+'</time>':'')+'</div><span>'+label(id,i)+icon('arrow')+'</span>'
  btn.onclick=()=>{show(i);viewer.showModal()}
  grid.append(btn)
 })
}
function show(index){
 current=(index+list().length)%list().length
 const id=list()[current],title=label(id,current)
 $('#content').innerHTML=type==='video'?'<video src="media/'+id+'.mp4" controls autoplay playsinline></video>':'<img src="media/'+id+'.webp" alt="'+title+'">'
 $('#caption').textContent=title+'   ·   '+(current+1)+' / '+list().length
 $('#prev').hidden=$('#next').hidden=list().length<2
}

$('#theme').onclick=()=>{light=!light;pref('theme',light?'light':'dark');theme()}
$('#contact').onclick=()=>info.showModal()
$('#prev').onclick=()=>show(current-1)
$('#next').onclick=()=>show(current+1)
viewer.onclose=()=>$('#content').replaceChildren()
viewer.onkeydown=e=>{
 if(e.target.tagName==='VIDEO'||list().length<2)return
 if(e.key==='ArrowLeft')show(current-1)
 if(e.key==='ArrowRight')show(current+1)
}
all('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close()
 d.onclick=e=>{if(e.target===d)d.close()}
})

const bios={
 en:['Portfolio','Bio','Work experience',
 'I’m Illia, a motion designer based in Kropyvnytskyi, Ukraine. I’ve spent over two years making ads for consumer apps and iGaming.',
 'Part-time','Full-time',
 'I planned new variations of ads alongside my motion design work. I wrote opening hooks, developed concepts and turned them into briefs the team could animate.',
 'I took app ads from the first brief and visual references to the final edit. I combined animation with AI-generated footage and adjusted the framing and timing for each social placement.',
 'I made video and static ads for iGaming campaigns. I generated images and footage, produced voice-overs, synced dialogue to the characters’ mouths and designed the sound.',
 'I progressed from Junior to Middle+ while creating video and static ads for iGaming affiliates. My work included voice-overs, lip-sync, face replacement and sound design.',
 'My portfolio includes game demos, health app ads, PWA layouts and social posts. I use scripts and plugins to automate repetitive production tasks.',
 'Tools & skills','Design & animation','Editing & sound','AI image & video','Automation','Education','Master’s degree in Management','Introduction to Motion Design','Scripting','Workflow automation','Explore my work'],
 uk:['Портфоліо','Про мене','Досвід роботи',
 'Я Ілля, моушн-дизайнер із Кропивницького. Понад два роки створюю рекламу для застосунків та iGaming.',
 'Часткова зайнятість','Повна зайнятість',
 'Поєднував моушн-дизайн із продюсуванням реклами. Розробляв нові концепції та варіанти перших секунд ролика, готував для команди брифи на виробництво.',
 'Створював рекламу застосунків від першого брифу та візуальних референсів до фінального монтажу. Поєднував анімацію з відео, згенерованим за допомогою ШІ. Адаптував композицію й темп роликів під формати соцмереж.',
 'Створював відеорекламу й статичні креативи для iGaming. Генерував зображення та відео, готував озвучення, синхронізував рухи губ персонажів із репліками та працював над звуковим оформленням.',
 'Виріс від Junior до Middle+, створюючи відео й банери для партнерського маркетингу в iGaming. Працював з озвученням, синхронізацією губ, заміною облич і саунд-дизайном.',
 'У портфоліо є демонстрації ігор, реклама застосунків для здоров’я, макети PWA й дописи для соцмереж. Повторювані завдання автоматизую за допомогою скриптів і плагінів.',
 'Інструменти та навички','Дизайн та анімація','Монтаж і звук','ШІ для зображень і відео','Автоматизація','Освіта','Магістр менеджменту','Вступ до моушн-дизайну','Написання скриптів','Автоматизація процесів','Мої роботи'],
 ru:['Портфолио','Обо мне','Опыт работы',
 'Я Илья, моушн-дизайнер из Кропивницкого. Больше двух лет создаю рекламу для приложений и iGaming.',
 'Частичная занятость','Полная занятость',
 'Совмещал моушн-дизайн с продюсированием рекламы. Разрабатывал новые концепции, придумывал несколько вариантов начала ролика и готовил для команды брифы на производство.',
 'Создавал рекламу приложений от первого брифа и подбора референсов до финального монтажа. Сочетал анимацию с видео, созданным с помощью ИИ. Адаптировал композицию и темп роликов под разные форматы соцсетей.',
 'Делал видеорекламу и статичные креативы для iGaming. Генерировал изображения и видео, готовил озвучку, синхронизировал движения губ персонажей с репликами и работал над звуковым оформлением.',
 'Вырос от Junior до Middle+, создавая ролики и баннеры для партнёрского маркетинга в iGaming. Работал с озвучкой, синхронизацией губ, заменой лиц и саунд-дизайном.',
 'В портфолио есть демонстрации игр, реклама приложений о здоровье, макеты PWA и посты для соцсетей. Повторяющиеся задачи автоматизирую с помощью скриптов и плагинов.',
 'Инструменты и навыки','Дизайн и анимация','Монтаж и звук','ИИ для изображений и видео','Автоматизация','Образование','Магистр менеджмента','Введение в моушн-дизайн','Написание скриптов','Автоматизация процессов','Мои работы']
}
function profile(t){
 const sets=[
  ['After Effects','Photoshop','Figma'],
  ['Premiere Pro','FL Studio'],
  ['Kling','Nano Banana','Midjourney','Seedance','Magnific Spaces','Weavy'],
  ['Claude Code','Codex',t[19],t[20]]
 ]
 return `<aside><h2>${t[2]}</h2><p>${t[3]}</p><p>${t[10]}</p></aside>
 <div class="details">
 <h3>${t[11]}</h3>
 ${sets.map((tools,i)=>`<h4>${t[12+i]}</h4><div class="skills">${tools.map(x=>'<span>'+x+'</span>').join('')}</div>`).join('')}
 <h3>${t[16]}</h3>
 <div class="school"><strong>CUNTU <small>2019 – 2025</small></strong>${t[17]}</div>
 <div class="school"><strong>University Kaino</strong>${t[18]}</div>
 <h3>${t[21]}</h3>
 <div class="samples">${Object.keys(groups).map((name,i)=>`<a href="#portfolio" data-group="${name}"><img alt="" src="media/t${[12,13,19][i]}.jpg">${name} ${icon('arrow')}</a>`).join('')}</div>
 </div>`
}

const companies=[
 ['Ruby Labs','rlabs-company',[['Creative Producer','10.2026','12.2026',6],['Motion Designer','05.2026','12.2026',7]]],
 ['TraffHub','traffhub',[['Middle+ Motion Designer','08.2025','04.2026',8]]],
 ['DEVILS','trafficdevils',[['Middle+ Motion Designer','10.2024','08.2025',9]]],
 ['Big Papa Creo','bigpapacreo',[['Junior Motion Designer','09.2024','10.2024']]]
]
function renderBio(){
 const bio=location.hash==='#bio',t=bios[lang]
 all('.views a').forEach((a,i)=>{
  a.textContent=t[i]
  a.setAttribute('aria-current',Boolean(i)===bio?'page':'false')
 })
 $('#history').hidden=!bio
 $('.intro').hidden=$('#gallery').hidden=bio
 $('#history').innerHTML=profile(t)+'<div class="career">'+companies.map(([name,url,jobs],i)=>
 '<article><a href="https://www.linkedin.com/company/'+url+'/" target="_blank" rel="noopener"><img src="company'+i+'.webp" alt="">'+name+icon('arrow')+'</a>'+
 jobs.map(([role,start,end,n])=>'<section><div class="dates">'+start+' — '+end+(i===0?' · '+t[n-2]:'')+'</div><h3>'+role+'</h3>'+(n?'<p>'+t[n]+'</p>':'')+'</section>').join('')+'</article>').join('')+'</div>'
}
$('#history').addEventListener('click',e=>{
 const link=e.target.closest('[data-group]')
 if(!link||e.ctrlKey||e.metaKey||e.shiftKey)return
 e.preventDefault();location.hash='portfolio';group=link.dataset.group
 type='video'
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
const pointer=$('.pointer'),fine=matchMedia('(hover:hover) and (pointer:fine)')
function resetPointer(){document.body.classList.remove('custom')}
addEventListener('pointermove',e=>{
 if(!fine.matches||e.pointerType==='touch'||e.target.closest('video,dialog'))return resetPointer()
 pointer.style.transform='translate3d('+e.clientX+'px,'+e.clientY+'px,0)'
 pointer.classList.toggle('hover',!!e.target.closest('a,button'))
 document.body.classList.add('custom')
})
document.documentElement.addEventListener('pointerleave',resetPointer)
window.addEventListener('blur',resetPointer)
render()



