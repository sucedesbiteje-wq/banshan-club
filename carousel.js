;(() => {
// 案例专区动态轮播：小导航栏筛选 + 大幅案例幻灯 + 自动播放
const body=document.body
if(!body.classList.contains('cases'))return
const library=document.querySelector('.library')
if(!library)return
const articles=[...library.querySelectorAll('.archive article')]
if(!articles.length || !window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal)return
window.__caseCarousel=true
const filters=library.querySelector('.filters')
const rail=library.querySelector('.subjects')
const buttons=rail?[...rail.querySelectorAll('button')]:[]
const output=library.querySelector('output')
const marker=rail?rail.querySelector('i'):null
const motion=matchMedia('(prefers-reduced-motion: reduce)')

const section=document.createElement('section')
section.className='carousel'
section.setAttribute('aria-roledescription','轮播')
section.setAttribute('aria-label','案例展示')
const track=document.createElement('div')
track.className='track'

const scenes=["case-01.jpg", "case-02.jpg", "case-03.jpg", "case-04.jpg", "case-05.jpg", "case-06.jpg", "case-07.jpg", "case-08.jpg", "case-09.jpg", "case-10.jpg", "case-11.jpg", "case-12.jpg", "case-13.jpg", "case-14.jpg"]
const panel=document.createElement('dialog')
panel.className='case-panel'
panel.setAttribute('aria-labelledby','story-title')
library.append(panel)
panel.addEventListener('close',()=>{section.classList.remove('paused');schedule()})
panel.addEventListener('click',e=>{if(e.target!==panel)return;const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()})
function readStory(article){
  stop()
  section.classList.add('paused')
  panel.innerHTML='<button type="button" aria-label="关闭详情">×</button><h2 id="story-title"></h2>'
  panel.querySelector('button').onclick=()=>panel.close()
  panel.querySelector('h2').textContent=article.querySelector('h2').textContent
  panel.append(article.querySelector('.detail-body').cloneNode(true))
  panel.showModal()
  panel.scrollTop=0
}
const slides=articles.map((article,i)=>{
  const slide=document.createElement('article')
  slide.className='slide'
  slide.dataset.cat=article.dataset.cat||''
  if(article.id){slide.id=article.id;article.removeAttribute('id')}
  const label=article.querySelector('summary small')
  const h2=article.querySelector('summary h2')
  const q=article.querySelector('.question')
  slide.innerHTML='<picture class="slide-photo"><img alt="" decoding="async"></picture>'+
   '<div class="slide-copy"><small>'+label.textContent+'　/　行业示意</small>'+
   '<h2>'+h2.innerHTML+'</h2><p class="slide-q">'+q.textContent+'</p>'+
   '<button type="button" class="read-story" aria-haspopup="dialog">查看案例</button></div>'
  slide.querySelector('button').onclick=()=>readStory(article)
  track.appendChild(slide)
  return slide
})

const reel=document.createElement('div')
reel.className='reel'
reel.innerHTML='<div class="counter" aria-live="polite"><span class="count">01</span><span aria-hidden="true">/</span><span class="total">'+slides.length+'</span></div>'+
 '<div class="bar" aria-hidden="true"><i></i></div>'+
 '<button type="button" class="step" data-prev aria-label="上一个案例"><svg viewBox="0 0 32 22" aria-hidden="true"><path d="M30 11H2m10-9L2 11l10 9"/></svg></button>'+
 '<button type="button" data-toggle aria-label="暂停自动轮播"><svg viewBox="0 0 20 20" aria-hidden="true"><path class="stop" d="M7 3v14m6-14v14"/><path class="start" d="M5 3l11 7-11 7Z"/></svg></button>'+
 '<button type="button" class="step" data-next aria-label="下一个案例"><svg viewBox="0 0 32 22" aria-hidden="true"><path d="M2 11h28M20 2l10 9-10 9"/></svg></button>'
section.appendChild(track)
section.appendChild(reel)
library.appendChild(section)
body.classList.add('carousel-on')
if(filters)filters.classList.add('interactive')

const PERIOD=7500
let current=0
let visible=slides.map((s,i)=>i)
let timer=null
let playing=!motion.matches
const countEl=reel.querySelector('.count')
const totalEl=reel.querySelector('.total')
const toggleBtn=reel.querySelector('[data-toggle]')
const barFill=reel.querySelector('.bar i')
const startIcon=toggleBtn.querySelector('.start')
const stopIcon=toggleBtn.querySelector('.stop')

function syncToggle(){
  toggleBtn.setAttribute('aria-label',playing?'暂停自动轮播':'继续自动轮播')
  startIcon.style.display=playing?'none':'block'
  stopIcon.style.display=playing?'block':'none'
}
function paint(){
  for(const n of [current,visible[(visible.indexOf(current)+1)%visible.length]]){
    if(n===undefined)continue
    const img=slides[n].querySelector('img')
    if(!img.hasAttribute('src')){
      img.fetchPriority=n===current?'high':'low'
      img.onerror=()=>{img.onerror=null;img.src="section-cases.jpg"}
      img.src=scenes[n]||'section-cases.jpg'
    }
  }
  slides.forEach((s,i)=>{
    const on=i===current
    s.classList.toggle('current',on)
    s.setAttribute('aria-hidden',String(!on))
    s.querySelectorAll('a,button').forEach(el=>{
      if(on)el.removeAttribute('tabindex')
      else el.setAttribute('tabindex','-1')
    })
  })
  countEl.textContent=String(Math.max(visible.indexOf(current),0)+1).padStart(2,'0')
  totalEl.textContent=String(visible.length)
  barFill.style.animation='none'
  void barFill.offsetWidth
  if(playing&&visible.length>1&&!motion.matches){
    barFill.style.animation=''
    section.classList.add('playing')
    section.classList.remove('paused')
  }else{
    barFill.style.animation='none'
    section.classList.remove('playing')
    if(!playing)section.classList.add('paused')
  }
}
function stop(){ if(timer){clearTimeout(timer);timer=null} }
function schedule(){
  stop()
  if(panel.open||document.hidden||!playing||visible.length<2||motion.matches)return
  timer=setTimeout(()=>step(1),PERIOD)
}
function show(i){
  if(!visible.includes(i))return
  current=i
  paint()
  schedule()
}
function step(d){
  const pos=visible.indexOf(current)
  if(pos<0)return
  show(visible[(pos+d+visible.length)%visible.length])
}
function remember(btn){
  try{
    const url=new URL(location.href)
    if(!btn||btn===buttons[0])url.searchParams.delete('category')
    else url.searchParams.set('category',btn.textContent.trim())
    if(slides.some(s=>'#'+s.id===url.hash))url.hash=''
    history.replaceState(history.state,'',url.href)
  }catch(err){ /* embedded browsers may block history changes */ }
}
function position(){
  if(!marker)return
  const btn=buttons.find(b=>b.getAttribute('aria-pressed')==='true')||buttons[0]
  if(!btn)return
  marker.style.setProperty('--extent',btn.offsetWidth+'px')
  marker.style.setProperty('--pos',btn.offsetLeft+'px')
}
function select(btn,restore){
  if(!btn)btn=buttons[0]
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
  const cat=(btn&&btn!==buttons[0])?btn.textContent.trim():null
  visible=[]
  slides.forEach((s,i)=>{
    const ok=!cat||s.dataset.cat===cat
    s.hidden=!ok
    if(ok)visible.push(i)
  })
  if(!visible.includes(current))current=visible.length?visible[0]:0
  if(output)output.textContent=visible.length+' 篇'
  if(!restore)remember(btn)
  if(btn&&rail)rail.scrollLeft=btn.offsetLeft-(rail.clientWidth-btn.offsetWidth)/2
  paint()
  schedule()
  position()
}
buttons.forEach((btn,i)=>{
  btn.onclick=()=>select(btn)
  btn.onkeydown=e=>{
    const key=e.key
    if(!['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','Home','End'].includes(key))return
    e.preventDefault()
    const stepD=key==='ArrowRight'||key==='ArrowDown'?1:-1
    const dest=key==='Home'?buttons[0]:key==='End'?buttons[buttons.length-1]:buttons[(i+stepD+buttons.length)%buttons.length]
    dest.focus({preventScroll:true})
    select(dest)
  }
})
reel.querySelector('[data-prev]').onclick=()=>step(-1)
reel.querySelector('[data-next]').onclick=()=>step(1)
toggleBtn.onclick=()=>{
  playing=!playing
  syncToggle()
  if(playing)schedule()
  else stop()
  paint()
}
document.addEventListener('visibilitychange',schedule)
section.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))stop()})
section.addEventListener('focusout',e=>{if(!section.contains(e.relatedTarget))schedule()})
section.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'){ e.preventDefault(); step(-1) }
  else if(e.key==='ArrowRight'){ e.preventDefault(); step(1) }
})
let x0=null
section.addEventListener('pointerdown',e=>{
  if(e.target.closest('button,a'))return
  section.setPointerCapture(e.pointerId)
  x0=e.clientX
})
section.addEventListener('pointercancel',()=>{x0=null})
section.addEventListener('pointerup',e=>{
  if(x0===null)return
  const dx=e.clientX-x0
  x0=null
  if(Math.abs(dx)>48)step(dx<0?1:-1)
})
if(motion.addEventListener)motion.addEventListener('change',()=>{
  if(motion.matches){ playing=false; stop(); syncToggle(); paint() }
})
window.addEventListener('hashchange',()=>{
  const target=slides.find(s=>s.id&&'#'+s.id===location.hash)
  if(!target)return
  const i=slides.indexOf(target)
  if(visible.includes(i))show(i)
  else{
    const b=buttons.find(btn=>btn.textContent.trim()===target.dataset.cat)
    if(b){ select(b,true); if(visible.includes(i))show(i) }
  }
  section.scrollIntoView({block:'center'})
})
window.addEventListener('resize',position)

function restore(){
  const cat=new URLSearchParams(location.search).get('category')
  const target=slides.find(s=>s.id&&'#'+s.id===location.hash)
  let btn=buttons.find(b=>b.textContent.trim()===cat)||buttons[0]
  if(target&&!visibleIncludesTarget(btn,target))btn=buttons.find(b=>b.textContent.trim()===target.dataset.cat)||btn
  select(btn,true)
  if(target){
    const i=slides.indexOf(target)
    if(visible.includes(i))show(i)
    section.scrollIntoView({block:'center'})
  }
}
function visibleIncludesTarget(btn,target){
  const cat=(btn&&btn!==buttons[0])?btn.textContent.trim():null
  return !cat||target.dataset.cat===cat
}
syncToggle()
restore()
requestAnimationFrame(position)
if(window.ResizeObserver)new ResizeObserver(position).observe(section)
})()
