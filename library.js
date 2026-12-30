;(() => {
if(window.__caseCarousel)return
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const rail=document.querySelector('.subjects')
if(rail){
 const library=rail.closest('.library'), filters=rail.parentElement
 const expand=filters.querySelector('.expand-index')
 const buttons=[...rail.querySelectorAll('button')]
 const articles=[...library.querySelectorAll('article')]
 const output=filters.querySelector('output')
 const mobile=matchMedia('(max-width:850px)')
 const marker=rail.querySelector('i')
 function edgeFade(){
  rail.classList.toggle('fade-start',rail.scrollLeft>2)
  rail.classList.toggle('fade-end',rail.scrollWidth-rail.clientWidth-rail.scrollLeft>2)
 }
 rail.addEventListener('scroll',edgeFade,{passive:true})
 let current=buttons[0]
 let animations=[]
 function cancelMotion(){
  animations.forEach(a=>a.cancel())
  animations=[]
 }
 if(motion.addEventListener)motion.addEventListener('change',cancelMotion)
 // Preserve native details and keyboard semantics on engines without auto-height transitions.
 if(!CSS.supports('interpolate-size','allow-keywords') && Element.prototype.animate){
  for(const details of library.querySelectorAll('details')){
   const summary=details.querySelector('summary')
   let running,expanded
   summary.addEventListener('click',e=>{
    if(motion.matches || e.defaultPrevented || e.target.closest('a,button'))return
    e.preventDefault()
    const from=details.getBoundingClientRect().height
    expanded=running ? !expanded : !details.open
    if(running)running.cancel()
    details.open=true
    const to=expanded ? details.offsetHeight : summary.offsetHeight
    details.style.overflow='hidden'
    running=details.animate([{height:from+'px'},{height:to+'px'}],{duration:expanded?440:300,easing:'cubic-bezier(.16,.82,.22,1)'})
    running.onfinish=()=>{
     details.open=expanded
     details.style.removeProperty('overflow')
     running=null
    }
   })
  }
 }
 function position(scroll=false){
  if(filters.classList.contains('expanded')) return
  const horizontal=mobile.matches
  const extent=horizontal?current.offsetWidth:current.offsetHeight-24
  const start=horizontal?current.offsetLeft:current.offsetTop+12
  marker.style.setProperty('--extent',extent+'px')
  marker.style.setProperty('--pos',start+'px')
  edgeFade()
  if(horizontal&&scroll){
   const left=start-(rail.clientWidth-extent)/2
   if(rail.scrollTo)rail.scrollTo({left,behavior:motion.matches?'auto':'smooth'})
   else rail.scrollLeft=left
  }
 }
 function disclosure(open){
  filters.classList.toggle('expanded',open)
  expand.setAttribute('aria-expanded',String(open))
  expand.textContent=open?'收起分类':'展开分类'
  if(!open)position(true)
 }
 function layoutIndex(){
  rail.classList.remove('ready')
  expand.hidden=!mobile.matches
  disclosure(false)
  requestAnimationFrame(()=>rail.classList.add('ready'))
 }
 expand.onclick=()=>disclosure(!filters.classList.contains('expanded'))
 filters.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&filters.classList.contains('expanded')){
   disclosure(false)
   expand.focus()
  }
 })
 // A filter belongs to the current page. Do not add a history entry for every click.
 function remember(btn){
  try{
   const url=new URL(location.href)
   if(btn===buttons[0])url.searchParams.delete('category')
   else url.searchParams.set('category',btn.textContent)
   if(articles.some(row=>'#'+row.id===url.hash))url.hash=''
   history.replaceState(history.state,'',url.href)
  }catch(err){ /* Some embedded browsers do not allow history changes. */ }
 }
 function show(btn,restore=false){
  const changed=current!==btn
  current=btn
  buttons.forEach(button=>button.setAttribute('aria-pressed',String(button===btn)))
  disclosure(false)
  if(!changed)return
  if(!restore)remember(btn)
  cancelMotion()
  const visible=articles.filter(article=>{
   article.hidden=btn!==buttons[0]&&article.dataset.cat!==btn.textContent
   return !article.hidden
  })
  output.textContent=visible.length+(filters.classList.contains('topic')?' 个问题':' 篇')
  if(restore)return
  const top=library.getBoundingClientRect().top
  if(top<0)library.scrollIntoView({block:'start',behavior:motion.matches||top < -innerHeight?'auto':'smooth'})
  if(motion.matches||!marker.animate)return
  const axis=mobile.matches?'scaleX':'scaleY'
  animations.push(marker.animate([1,.95,1.06,1].map((v,i)=>({transformOrigin:'center',offset:[0,.15,.7,1][i],opacity:[.9,.75,1,1][i],transform:axis+'('+v+')'})),{duration:300,composite:'add',easing:'ease-out'}))
  animations.push(output.animate([{opacity:.25},{opacity:1}],{duration:300,delay:50,fill:'backwards'}))
  visible.slice(0,5).forEach((row,i)=>{
   animations.push(row.animate([
    {opacity:.56,transform:'translateY(6px)'},
    {opacity:1,transform:'translateY(0)'}
   ],{duration:460,delay:38*i,easing:'cubic-bezier(.16,.82,.22,1)',fill:'backwards'}))
  })
 }
 buttons.forEach((btn,i)=>{
  btn.style.setProperty('--order',i)
  btn.onclick=()=>show(btn)
  btn.onkeydown=e=>{
   const key=e.key
   if(!['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','Home','End'].includes(key))return
   e.preventDefault()
   const step=key==='ArrowRight'||key==='ArrowDown'?1:-1
   const dest=key==='Home'?buttons[0]:key==='End'?buttons[buttons.length-1]:buttons[(i+step+buttons.length)%buttons.length]
   dest.focus({preventScroll:true})
   show(dest)
  }
 })
 function restoreView(){
  const target=articles.find(row=>row.id&&'#'+row.id===location.hash)
  const category=new URLSearchParams(location.search).get('category')
  const selected=buttons.find(btn=>btn.textContent===category)
  const filtered=selected&&(!target||target.dataset.cat===category)
  const wasHidden=target&&target.hidden
  show(filtered?selected:buttons[0],true)
  if(target){
   const details=target.querySelector('details')
   if(details)details.open=true
   if(wasHidden)target.scrollIntoView({block:'start'})
  }
 }
 window.addEventListener('hashchange',restoreView)
 restoreView()
 filters.classList.add('interactive')
 if(mobile.addEventListener)mobile.addEventListener('change',layoutIndex)
 else if(mobile.addListener)mobile.addListener(layoutIndex)
 if(window.ResizeObserver)new ResizeObserver(()=>position()).observe(rail)
 else window.addEventListener('resize',()=>position())
 layoutIndex()
}
})()
