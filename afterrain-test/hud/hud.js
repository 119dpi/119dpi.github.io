(()=>{
'use strict'
const icons={
 pause:'<path fill="currentColor" stroke="none" d="M5 4h5v16H5zm9 0h5v16h-5z"/>',
 play:'<path d="M6 3.5 20 12 6 20.5Z" stroke="none" fill="currentColor"/>',
 sound:'<path d="M2 9H6L11 4V20L6 15H2Z" fill="currentColor" stroke-width="1"/><path d="M15 8a5.4 5.4 0 0 1 0 8M18 5a9.4 9.4 0 0 1 0 14"/>',
 mute:'<path d="M2 9H6L11 4V20L6 15H2Z" fill="currentColor" stroke-width="1"/><path d="m15 9 6 6m0-6-6 6"/>',
 gear:'<path d="M9.8 4.9L10.2 1.8L13.8 1.8L14.2 4.9L15.5 5.5L18.0 3.5L20.5 6.0L18.5 8.5L19.1 9.8L22.2 10.2L22.2 13.8L19.1 14.2L18.5 15.5L20.5 18.0L18.0 20.5L15.5 18.5L14.2 19.1L13.8 22.2L10.2 22.2L9.8 19.1L8.5 18.5L6.0 20.5L3.5 18.0L5.5 15.5L4.9 14.2L1.8 13.8L1.8 10.2L4.9 9.8L5.5 8.5L3.5 6.0L6.0 3.5L8.5 5.5ZM8.8 12a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0-6.4 0"/>',
 full:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
 exit:'<path d="M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5"/>',
 dash:'<path stroke="none" fill="currentColor" d="M1 5h6l5 7-8 7H0l7-7zm9 0h7l5 7-8 7H8l9-7z"/>',
 wait:'<path d="M12 2a10 10 0 1 1-7 3M12 6v6l4 3"/>',
 flash:'<path d="M14 1 3 14h7l-1 9 12-13h-8z" stroke="none" fill="currentColor"/>',
 star:'<path d="M12 0Q13 11 24 12Q13 13 12 24Q11 13 0 12Q11 11 12 0" stroke="none" fill="currentColor"/>',
 flower:'<g stroke="none" fill="currentColor">'+Array.from({length:5},(_,i)=>'<g transform="rotate('+i*72+' 12 12)"><path d="M12 12C7 10 6.6 4 9.5 1.6L12 3.7 14.5 1.6C17.4 4 17 10 12 12"/><path d="M12 12v-4" stroke="#a0406e" stroke-width=".5"/><circle cx="12" cy="7.8" r=".7" fill="#fff8ce"/></g>').join('')+'<circle cx="12" cy="12" r="1.9" fill="#ffedaf"/></g>'
}
const icon=k=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>'
const bound=(v,top)=>Math.min(top,Math.max(0,+v||0)),two=v=>String(v).padStart(2,'0')
function create(host,actions={},options={}){
 const cfg={tired:.5,critical:.25,hitMs:290,...options}
 const root=document.createElement('div')
 root.className='sol-hud';root.hidden=true
 const tools=['pause','sound','gear','full']
 root.innerHTML=`<div class="sh-layer">
 <div class="sh-shade"></div>
 <div class="sh-left">
 <div class="sh-shell"><div class="sh-glass"></div></div>
 <div class="sh-profile"><div class="sh-face"></div><i></i></div>
 <div class="sh-cherry">${icon('flower')}</div>
 <div class="sh-xp" hidden><i></i></div><div class="sh-main">
 <div class="sh-line"><strong>솔</strong><span class="sh-lv"></span><div class="sh-numbers"><i>HP</i> <b class="sh-health"></b><span> / </span><span class="sh-max"></span></div></div>
 <div class="sh-track sh-hp" role="meter" aria-label="체력" aria-valuemin="0"><div class="sh-lag"></div><div class="sh-fill"></div></div>
 <div class="sh-track sh-sp" role="meter" aria-label="필살기 게이지" aria-valuemin="0" aria-valuemax="100"><div class="sh-fill"></div></div>
 <div class="sh-bottom"><div class="sh-special">${icon('flash')}<i>${options.spLabel||'SP'}</i><b></b><em></em></div><div class="sh-dodge"></div></div>
 </div>
 </div>
 <div class="sh-place"><div><i>STAGE</i><b></b><span></span><strong></strong></div></div>
 <div class="sh-right"><div class="sh-score"><label>SCORE</label><b></b></div><div class="sh-tools">${tools.map(t=>'<button type="button" class="sh-'+t+'" data-key="'+t+'"></button>').join('')}</div></div>
 <div class="sh-flags"><span>DEMO ONLY</span><button type="button">TEST</button></div><div class="sh-notice"></div>
 <div class="sh-boss"><strong></strong><div><i></i></div></div>
 </div>`
 function setOpacity(value){root.style.setProperty('--panel-opacity',bound(value,1))}
 if(options.opacity!=null)setOpacity(options.opacity)
 host.append(root)
 const $=s=>root.querySelector(s),stage=$('.sh-layer'),el={}
 ;['lv','health','max','hp','sp','lag','special','dodge','place','score','boss','notice',...tools].forEach(k=>el[k]=$('.sh-'+k))
 const xp=$('.sh-xp'),xpBar=$('.sh-xp i'),hpFill=$('.sh-hp .sh-fill'),spFill=$('.sh-sp .sh-fill'),scoreNum=$('.sh-score b'),loc=$('.sh-place strong'),zone=$('.sh-place b'),spNum=$('.sh-special b'),skill=$('.sh-special em'),bossName=$('.sh-boss strong'),bossFill=$('.sh-boss i')
 const set=(node,v)=>{if(node.textContent!==String(v))node.textContent=v}
 let last={},timer=0,state='normal',hitUntil=0
 function size(){if(root.hidden)return;stage.style.transform='scale('+(root.clientWidth/1280)+')'}
 $('.sh-flags span').hidden=!options.demo
 const test=$('.sh-flags button')
 test.hidden=!actions.test
 test.onclick=()=>{test.blur();actions.test?.()}
 $('.sh-flags').hidden=!actions.test&&!options.demo
 root.toggleWindow=(c,on)=>root.classList.toggle(c,!!on)
 const watcher=new ResizeObserver(size);watcher.observe(host)
 function button(k,key,title){
  const b=el[k];if(b.dataset.icon===key)return
  b.dataset.icon=key;b.innerHTML=icon(key);b.title=title;b.setAttribute('aria-label',title)
 }
 function setFull(){button('full',document.fullscreenElement?'exit':'full',document.fullscreenElement?'전체 화면 해제':'전체 화면')}
 tools.forEach(k=>{
  const b=el[k];b.addEventListener('pointerdown',e=>e.stopPropagation())
  b.onclick=e=>{e.stopPropagation();b.blur();if(actions[k])actions[k]();else if(k==='full'){if(document.fullscreenElement)document.exitFullscreen();else host.requestFullscreen?.()?.catch(()=>{})}}
  if(!actions[k]&&k!=='full')b.hidden=true
 })
 document.addEventListener('fullscreenchange',setFull);setFull();button('gear','gear','설정')
 function face(){
  const n=performance.now()<hitUntil?'hit':state
  if(root.dataset.face!==n)root.dataset.face=n
 }
 function hit(ms=cfg.hitMs){
  clearTimeout(timer);hitUntil=performance.now()+ms;face()
  timer=setTimeout(()=>{hitUntil=0;face()},ms)
 }
 function update(d){
  const first=root.hidden
  if(first){root.hidden=false;size()}
  const max=Math.max(1,+d.max||1),hp=bound(d.hp,max),sp=bound(d.sp,100),r=hp/max
  if(first||hp!==last.hp||max!==last.max){
   const lost=!first&&max===last.max&&hp<last.hp
   state=r<=cfg.critical?'critical':r<=cfg.tired?'tired':'normal'
   root.dataset.health=state
   if(lost&&d.damage!==false)hit();else face()
   const pct=(r*100).toFixed(3)+'%'
   hpFill.style.width=pct
   el.lag.style.transition=lost?'width .44s ease-out .24s':'none'
   el.lag.style.width=pct
   el.hp.setAttribute('aria-valuemax',max);el.hp.setAttribute('aria-valuenow',hp)
   set(el.health,Math.ceil(hp));set(el.max,Math.ceil(max))
  }
  if(d.hit&&!last.hit)hit()
  if(sp!==last.sp||first||d.burst!==last.burst||d.special!==last.special){
   spFill.style.width=sp+'%';el.sp.setAttribute('aria-valuenow',sp)
   set(spNum,Math.floor(sp)+(options.spPct===false?'':'%'));root.classList.toggle('sh-ready',sp>=100&&options.spReady!==false)
   set(skill,d.special!=null&&options.spReady===false?d.special:sp>=100?(d.special??(d.burst?'Z+X 폭쇄권':'Z+X 필살기')):'')
  }
  const cd=Math.max(0,Math.ceil((d.cd||0)*10)),available=!cd&&d.canDodge!==false
  if(first||cd!==last.cd||available!==last.available){
   el.dodge.classList.toggle('sh-wait',!available)
   el.dodge.innerHTML=icon(available?'dash':'wait')+(available?'회피 가능':cd?'회피 '+(cd/10).toFixed(1)+'초':'회피 대기')
  }
  if(first||d.exp!==last.exp){
    xp.hidden=d.exp==null;xpBar.style.width=bound(d.exp,1)*100+'%';last.exp=d.exp
  }
  const s=d.stage??1
  if(s!==last.stage||d.area!==last.area||first){set(zone,two(s));set(loc,d.area??['옥상 입구','옥상 서편','옥상 출입문'][s-1]??'')}
  if(d.level!==last.level||first){el.lv.hidden=d.level==null;set(el.lv,d.level==null?'':'Lv. '+d.level)}
  if(d.score!==last.score||first){let v=String(Math.floor(Math.max(0,d.score||0))).padStart(7,'0');set(scoreNum,v);scoreNum.style.fontSize=Math.min(32,240/v.length)+'px'}
  if(d.paused!==last.paused||first)button('pause',d.paused?'play':'pause',d.paused?'계속하기':'일시 정지')
  if(d.muted!==last.muted||first)button('sound',d.muted?'mute':'sound',d.muted?'소리 켜기':'음소거')
  const boss=d.boss
  if(el.boss.hidden===!!boss)el.boss.hidden=!boss
  if(boss){set(bossName,boss.name||'');const ratio=bound(boss.hp,Math.max(1,boss.max))/Math.max(1,boss.max);if(last.bossRatio!==ratio)bossFill.style.width=ratio*100+'%';last.bossRatio=ratio}
  const notice=boss?'':d.notice||''
  if(notice!==last.notice||first||last.boss!==!!boss){last.boss=!!boss;$('.sh-flags').hidden=!!boss||!!notice||(!actions.test&&!options.demo);el.notice.hidden=!notice;set(el.notice,notice)}
  Object.assign(last,{hp,max,sp,stage:s,area:d.area,score:d.score,level:d.level,hit:d.hit,burst:d.burst,special:d.special,muted:d.muted,paused:d.paused,cd,available,notice})
 }
 function hide(){if(root.hidden)return;root.hidden=true;clearTimeout(timer);hitUntil=0;last={}}
 return {update,hit,hide,setOpacity,root,destroy(){hide();watcher.disconnect();document.removeEventListener('fullscreenchange',setFull);root.remove()}}
}
// 같은 그림을 캔버스에 그릴 때 쓰는 [경로, 채움] 목록
const paths=Object.fromEntries(['sound','mute','gear','full','exit'].map(k=>[k,[...icons[k].matchAll(/<path d="([^"]+)"([^>]*)>/g)].map(m=>[m[1],/fill=/.test(m[2])])]))
window.AfterRainHUD={create,paths,icons:Object.fromEntries(Object.keys(icons).map(k=>[k,icon(k)]))}
})()

