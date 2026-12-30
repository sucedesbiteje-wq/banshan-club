;(() => {
  const menu = document.querySelector('.menu')
  const nav = document.getElementById('nav')
  const bar = menu && menu.closest('header')
  if (!bar || !nav) return
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const desktop = matchMedia('(min-width:851px)')
  const dimmer = document.createElement('div')
  dimmer.className = 'dimmer'
  dimmer.setAttribute('aria-hidden','true')
  bar.after(dimmer)

  function toggle(open) {
    nav.classList.toggle('open', open)
    bar.classList.toggle('expanded', open)
    menu.setAttribute('aria-expanded',String(open))
    menu.textContent = open ? '关闭菜单' : '菜单'
  }
  nav.querySelectorAll('a').forEach((link,i)=>link.style.setProperty('--order',i))
  // A single marker can change direction without restarting at the active link.
  const links=Array.from(nav.querySelectorAll('a'))
  const current=nav.querySelector('[aria-current]')
  function point(link){
    const show=desktop.matches && link && (document.body.classList.contains('index') || link!==links[links.length-1])
    if(show){
      nav.style.setProperty('--nav-x',link.offsetLeft+'px')
      nav.style.setProperty('--nav-w',link.offsetWidth+'px')
    }
    nav.classList.toggle('pointing',Boolean(show))
  }
  function reset(){point(current)}
  links.forEach(link=>{
    link.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')point(link)})
    link.addEventListener('focus',()=>point(link))
  })
  nav.addEventListener('pointerleave',reset)
  nav.addEventListener('focusout',e=>{if(!nav.contains(e.relatedTarget))reset()})
  window.addEventListener('pageshow',reset)
  window.addEventListener('resize',reset)
  if(window.ResizeObserver)new ResizeObserver(reset).observe(nav)
  reset()
  menu.addEventListener('click',()=>toggle(!nav.classList.contains('open')))
  dimmer.addEventListener('click',()=>toggle(false))
  nav.addEventListener('click',e=>{
    const link = e.target.closest('a')
    if (!link || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
    toggle(false)
    if (link.href === location.href) {
      e.preventDefault()
      window.scrollTo({top:0,behavior:reduced.matches?'auto':'smooth'})
    }
  })
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape' && nav.classList.contains('open')) {
      toggle(false)
      menu.focus()
    }
  })
  document.addEventListener('focusin',e=>{
    if (!bar.contains(e.target) && nav.classList.contains('open')) toggle(false)
  })
  if (desktop.addEventListener) desktop.addEventListener('change',()=>toggle(false))
  else if (desktop.addListener) desktop.addListener(()=>toggle(false))
  window.addEventListener('pagehide',()=>toggle(false))
  bar.classList.add('interactive')

  // One passive scroll listener and at most one update per painted frame.
  let hero, photo, request=0, last=-1
  function paint() {
    request=0
    const y=Math.max(0,window.scrollY)
    const height=hero && !reduced.matches ? hero.offsetHeight : 0
    const progress=height ? Math.min(1,y/height) : 0
    bar.classList.toggle('scrolled',y>2)
    if (!photo || last===progress) return
    last=progress
    photo.style.setProperty('--lift',(progress*5).toFixed(2)+'%')
    photo.style.setProperty('--zoom',(1+progress*.13).toFixed(3))
  }
  function update() {
    if (!request) request=requestAnimationFrame(paint)
  }
  window.addEventListener('scroll',update,{passive:true})
  window.addEventListener('resize',update)
  window.addEventListener('pageshow',update)

  function init() {
    hero=document.querySelector('.hero')
    photo=document.querySelector('.gallery')
    update()
    if(!window.IntersectionObserver || !Element.prototype.animate) return
    const easing='cubic-bezier(.16,.82,.22,1)'
    const active=new Set()
    const observer=new IntersectionObserver(entries=>{
      let order=0
      for(const {target,isIntersecting,boundingClientRect} of entries) {
        if (!isIntersecting) continue
        observer.unobserve(target)
        if (reduced.matches || boundingClientRect.top<64 || target.matches(':target') || target.contains(document.activeElement)) continue
        const animation=target.animate(
          [{opacity:.26,transform:'translateY(15px)'},{opacity:1,transform:'none'}],
          {easing,duration:750,delay:Math.min(order++,4)*45,fill:'backwards'})
        active.add(animation)
        animation.onfinish=animation.oncancel=()=>active.delete(animation)
      }
    },{rootMargin:'0px 0px 24px 0px'})
    for (const el of document.querySelectorAll('.service,.stages article,.roles>div,.team>h2,.profile,.partnership,.inquiry,.connect,.partner .services>div,.partner .faq')) {
      if (el.getBoundingClientRect().top>=innerHeight) observer.observe(el)
    }
    if (reduced.addEventListener) reduced.addEventListener('change',()=>{
      update()
      if (reduced.matches) active.forEach(a=>a.cancel())
    })
    window.addEventListener('pagehide',()=>active.forEach(a=>a.cancel()))
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true})
  else init()
})()

;(() => {
  function setupDirectory() {
    const directory = document.querySelector('.sitemap')
    if (!directory) return
    directory.querySelectorAll('section').forEach((section,i)=>{
      const title=section.querySelector('h3')
      const panel=title.nextElementSibling
      const label=document.createElement('span')
      const button=document.createElement('button')
      panel.id='footer-links-'+i
      button.type='button'
      button.setAttribute('aria-controls',panel.id)
      button.setAttribute('aria-expanded','false')
      label.textContent=button.textContent=title.textContent
      title.textContent=''
      title.append(label,button)
      button.onclick=()=>{
        const open=section.classList.toggle('expanded')
        button.setAttribute('aria-expanded',String(open))
      }
    })
    directory.classList.add('ready')
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',setupDirectory,{once:true})
  else setupDirectory()
})()

// A stale CDN edge may receive the manifest before the HTML. Check both.
;(() => {
  const current=document.querySelector('meta[name="site-version"]')?.content
  if (!current || !/^https?:$/.test(location.protocol) || !window.fetch) return
  const local=location.hostname==='127.0.0.1' || location.hostname==='localhost'
  let checking=false
  async function check(){
    if(checking || document.hidden || !navigator.onLine || document.querySelector('dialog[open],input:focus,textarea:focus,[contenteditable]:focus'))return
    checking=true
    const controller=window.AbortController && new AbortController()
    const timer=setTimeout(()=>controller && controller.abort(),10000)
    const opts={cache:'no-store',signal:controller ? controller.signal : undefined}
    try{
      const response=await fetch('version.json?t='+Math.floor(Date.now()/(local?1000:30000)),opts)
      if(!response.ok)return
      const {version}=await response.json()
      if(version===current || !/^[a-f0-9]{16}$/.test(version))return
      const url=new URL(location.href)
      url.searchParams.set('_v',version)
      const page=await fetch(url,opts)
      if(!page.ok || !(await page.text()).includes('<meta name="site-version" content="'+version+'">'))return
      if(document.hidden || document.querySelector('dialog[open],input:focus,textarea:focus,[contenteditable]:focus'))return
      const key='site-refresh:'+location.pathname
      if(Date.now()-Number(sessionStorage.getItem(key))<(local?1000:60000))return
      sessionStorage.setItem(key,String(Date.now()))
      if(!location.hash)sessionStorage.setItem(key+':scroll',JSON.stringify([url.href,scrollY]))
      location.replace(url)
    }catch(e){ /* Keep the current page usable offline. */ }
    finally{ clearTimeout(timer);checking=false }
  }
  const url=new URL(location.href)
  if(url.searchParams.get('_v')===current){
    try{
      const key='site-refresh:'+location.pathname+':scroll'
      const [href,y]=JSON.parse(sessionStorage.getItem(key)||'[]')
      sessionStorage.removeItem(key)
      if(href===url.href)window.addEventListener('load',()=>scrollTo(0,y),{once:true})
    }catch(e){}
    url.searchParams.delete('_v')
    history.replaceState(history.state,'',url)
  }
  setInterval(check,local?1200:30000)
  document.addEventListener('visibilitychange',check)
  window.addEventListener('online',check)
  window.addEventListener('pageshow',event=>{if(event.persisted)check()})
})()
