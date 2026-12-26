(()=>{
'use strict'
const paths={
 replay:'<path d="M3 10a9 9 0 1 1 1.7 7.4M3 4v6h6"/>',
 home:'<path d="m2 11 10-8 10 8m-17-2v12h5v-7h4v7h5V9"/>',
 combo:'<path d="M1.5 6h6m-7 5h4m-2 5h3M14 2 6 14h6l-2 8 11-13h-7l3-7z"/>',
 counter:'<path d="M18.7 5.3 12 2 3.8 6v5.5c0 4.4 3.4 8.1 8.2 10.5 4.5-2.2 7.7-5.7 8.2-10m-12 .5 3 3 10-10"/>',
 clock:'<circle cx="12" cy="13.5" r="8.3"/><path d="M9 2h6m-3 0v3m0 4v4.5l3 1.8M18 7l2-2"/>',
 cup:'<path d="M6 3h12v5c0 4-2.5 7-6 7s-6-3-6-7zM6 5H2c0 4 1 6 5 6m11-6h4c0 4-1 6-5 6m-5 4v4m-5 2h10m-8-1h6"/>',
 tip:'<path d="M9 17c0-3-4-4-4-9a7 7 0 0 1 14 0c0 5-4 6-4 9zm1 3h4m-3 2h2m-1-5v-6m-2-2 2 2 2-2"/>',
 arrow:'<path d="m9 5 7 7-7 7"/>',
 back:'<path d="M20 5v10H4m6-6-6 6 6 6"/>',
 star:'<path stroke="none" fill="currentColor" d="M12 0Q13 11 24 12Q13 13 12 24Q11 13 0 12Q11 11 12 0"/>'
}
const svg=(name)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+paths[name]+'</svg>'
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const petal='M0 0C-11-3-14-16-5-21L0-17 5-21C14-16 11-3 0 0Z'
const flower='<svg aria-hidden="true" viewBox="-24 -24 48 48" fill="currentColor">'+times(5,i=>'<g transform="rotate('+72*i+')"><path d="'+petal+'"/><path d="M0 0V-9" stroke="#7c254f" stroke-width=".9"/><circle cy="-9" r="1.4" fill="#fff4da"/></g>')+'<circle r="3.8" fill="#fff0cb"/></svg>'
const branch='<path d="M87 125Q10 100 33 35" fill="none" stroke="currentColor" stroke-width="1.25"/>'+times(8,i=>{
 let t=i/8,u=1-t,x=u*u*87+2*u*t*10+t*t*33,y=u*u*125+2*u*t*100+t*t*35,r=Math.atan2(-25*u-65*t,-77*u+23*t)*180/Math.PI+90
 return '<g transform="translate('+x+' '+y+') rotate('+r+') scale('+(1-i*.037)+')"><path d="M0 0Q-13-1-16-19Q-2-14 0 0M0 0Q-2-10 9-20Q12-9 0 0"/></g>'})+'<path d="M32 41Q26 29 43 14Q42 32 32 41"/>'
const wreath='<svg class="rc-laurel" viewBox="0 0 190 140" fill="currentColor" aria-hidden="true">'+branch+'<g transform="translate(190 0)scale(-1 1)">'+branch+'</g><path d="M95 117 103 125 95 133 87 125Z M95 1Q97 13 107 14Q97 16 95 27Q93 16 83 14Q93 13 95 1"/></svg>'
const num=n=>Math.max(0,Math.floor(Number(n)||0)).toLocaleString('en-US')
const two=n=>String(n).padStart(2,'0')
const duration=n=>[...(n>=3600?[two(Math.floor(n/3600))]:[]),two(Math.floor(n/60)%60),two(Math.floor(n)%60)].join(':')
function create(host,events={}){
 const root=document.createElement('section')
 root.className='rc-ui';root.hidden=true;root.setAttribute('aria-label','클리어')
 root.innerHTML=`<div class="rc-stage">
 <div class="rc-sky"></div><div class="rc-sol"></div><div class="rc-vignette"></div>
 <div class="rc-air" aria-hidden="true">${times(17,i=>'<i style="left:'+((i*23+9)%100)+'%;top:'+((i*41+3)%100)+'%;--delay:-'+(i*.9)+'s;--duration:'+(7+i%6)+'s;--size:'+(5+(i*7)%14)+'px"></i>')}</div>
 <div class="rc-pane">
 <div class="rc-tag">${flower}<em>CLEAR</em><span></span><b>CHAPTER <strong data-v="stage"></strong></b></div>
 <h1 data-v="title"></h1>
 <div class="rc-ink" aria-hidden="true"><svg viewBox="0 0 544 32" preserveAspectRatio="none"><path fill="currentColor" d="M1 27Q169 2 526 6Q219 9 1 27M70 25Q206 8 351 12Q176 15 70 25M216 8Q397-3 540 7Q405 1 216 8"/></svg>${svg('star')}</div>
 <div class="rc-result"><div class="rc-score"><div class="rc-scoreLabel">획득 점수</div><b data-v="score"></b>
 <div class="rc-best">${svg('cup')}최고 기록 <strong data-v="record"></strong></div></div>
 <div class="rc-rank">${wreath}<b data-v="rank"></b><label>최고 등급</label></div></div>
 <div class="rc-stats">${[['combo','최대 콤보','HIT'],['counter','퍼펙트 카운터','회'],['clock','전투 시간','']].map(([i,l,u])=>'<div><label>'+svg(i)+l+'</label><b data-v="'+i+'"></b><small>'+u+'</small></div>').join('')}</div>
 <div class="rc-quote"><span data-v="quote"></span></div>
 <div class="rc-choices">${[['next','에피소드 2로'],['replay','다시 플레이'],['home','처음으로']].map(([ico,t],n)=>'<button type="button" data-action="'+ico+'"><span class="rc-face"><span class="rc-flower">'+flower+'</span><span class="rc-word">'+svg(ico==='next'?'arrow':ico)+'<span data-t>'+t+'</span></span></span><span class="rc-glow">'+svg('star')+'</span></button>').join('')}</div>
 <div class="rc-help"><span><kbd>←</kbd><kbd>→</kbd>선택</span><span><kbd>Enter</kbd>결정</span><span><kbd>Esc</kbd>처음으로</span></div>
 </div></div>`
 host.appendChild(root)
 const $=s=>root.querySelector(s),stage=$('.rc-stage'),all=[...root.querySelectorAll('button')],fields=Object.fromEntries([...root.querySelectorAll('[data-v]')].map(el=>[el.dataset.v,el]))
 let sel=0,keys=all   // next 버튼은 open({next:'글자'}) 를 줄 때만 나온다
 function size(){if(!root.hidden)stage.style.transform='scale('+Math.min(root.clientWidth/1280,root.clientHeight/720)+')'}
 const resize=new ResizeObserver(size);resize.observe(host)
 function choose(i,silent=false){
   if(sel!==i&&!silent)events.move?.()
   sel=i;keys.forEach((b,k)=>{b.classList.toggle('chosen',k===i);b.tabIndex=k===i?0:-1})
 }
 function close(){root.hidden=true}
 function take(i){if(root.hidden)return;const a=keys[i].dataset.action;close();events[a]?.()}
 function key(k){
  if(root.hidden)return false
  if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','Tab'].includes(k)){choose((sel+(k==='ArrowLeft'||k==='ArrowUp'?keys.length-1:1))%keys.length);keys[sel].focus({preventScroll:true})}
  else if(['Enter','NumpadEnter','Space'].includes(k))take(sel)
  else if(k==='Escape')take(keys.length-1)
  else return false
  return true
 }
 function onKey(e){if(root.hidden||e.metaKey||e.ctrlKey||e.altKey)return
   if(!e.repeat&&key(e.code)){e.preventDefault();e.stopImmediatePropagation()}
   else if(e.repeat&&['Enter','NumpadEnter','Space','Tab','Escape','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation()}
 }
 window.addEventListener('keydown',onKey,true)
 all.forEach(b=>{const at=()=>keys.indexOf(b)
  b.onpointermove=e=>{if(e.pointerType!=='touch'&&at()!==sel)choose(at())}
  b.onfocus=()=>choose(at());b.onpointerdown=()=>choose(at())
  b.onclick=()=>take(at())
 })
 function open(d={}){
  const n=d.chapter??1
  const values={stage:two(n),title:d.title??"잘못된 옥상의 진실",score:num(d.score),record:num(Math.max(d.score||0,d.record||0)),rank:d.rank??'D',combo:num(d.combo),counter:num(d.counter),clock:duration(d.seconds||0),quote:d.quote??"“날 굴복시킬 자신 있을 때 다시 도전해 봐.”"}
  Object.entries(values).forEach(([k,v])=>{fields[k].textContent=v})
  all[0].hidden=!d.next;all[0].style.display=d.next?'':'none';if(d.next)all[0].querySelector('[data-t]').textContent=d.next
  keys=d.next?all:all.slice(1);$('.rc-choices').style.gridTemplateColumns=d.next?'222px 204px 172px':'';$('.rc-choices').style.gap=d.next?'8px':''
  root.hidden=false;size();sel=-1;choose(0,true)
  keys[0].focus({preventScroll:true})
  function fit(){
   if(root.hidden)return
   for(const [k,max] of Object.entries({score:338,rank:110,quote:566,combo:130,counter:130,clock:163,record:200,title:572})){
    const el=fields[k];el.style.removeProperty('font-size')
    if(el.scrollWidth>max)el.style.fontSize=(parseFloat(getComputedStyle(el).fontSize)*max/el.scrollWidth)+'px'
   }
  }
  fit();document.fonts.ready.then(fit)
 }
 return {open,close,key,root,destroy(){resize.disconnect();window.removeEventListener('keydown',onKey,true);root.remove()}}
}
window.AfterRainClear={create,icons:{...Object.fromEntries(Object.keys(paths).map(k=>[k,svg(k)])),flower,wreath}}
})()

