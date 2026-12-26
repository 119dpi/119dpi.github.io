// ── 첫 실행 다운로드 게이지 (사용자 2026-12-26: "받는중에 진행 다운로드 100% 게이지 를 넣었으면해") ──
// 게임이 처음에 받는 파일을 여기서 대신 받으면서 실제로 도착한 바이트를 센다. 목록은 따로 없다: 게임이 art() 로 부르는 그림이 저절로 다 들어온다 (core.js).
// 크기는 HEAD 로 먼저 물어 전체 용량을 알아낸다. 다 받은 그림은 브라우저 캐시에서 바로 열린다.
// index.html 에서 game.*.js 보다 먼저 불러온다. 이 파일이 없어도 게임은 예전처럼 켜진다.
// 주의: 여기에 canvas 를 넣지 않는다. 게임이 페이지의 첫 canvas 를 게임 화면으로 쓴다 (core.js)
window.BOOT=(()=>{
const box=document.querySelector('#loading');if(!box||!window.fetch||!window.ReadableStream)return null
const KEY='afterrain-load:'+location.pathname,HINT=+(()=>{try{return localStorage.getItem(KEY)}catch{}})()||34e6
const PAR=10,STALL=20e3,TRIES=4,B={on:true}
// ───── 받기 ─────
const F=new Map,Q=[];let run=0,sealed=false,ask=0,last=performance.now(),bad=false
const wait=ms=>new Promise(r=>setTimeout(r,ms))
async function get(f){
 for(let n=0;;n++){
  const c=new AbortController;let at=performance.now(),tm=setInterval(()=>{if(performance.now()-at>STALL)c.abort()},1000)
  try{
   const r=await fetch(f.u,{signal:c.signal,priority:f.p?'high':'auto'});if(!r.ok)throw Error(r.status)
   if(!f.len)f.len=+r.headers.get('content-length')||0
   const d=r.body.getReader();f.got=0
   for(;;){const {done,value}=await d.read();if(done)break;f.got+=value.length;at=last=performance.now()}
   f.len=f.len||f.got;f.ok=true;return
  }catch(e){f.got=0;if(n+1>=TRIES)throw e;await wait(600*(n+1))}
  finally{clearInterval(tm)}}}
// 로비가 뜬 뒤 조용히 받을 때는 두 개씩만 받아 소리·이야기 그림에 길을 비켜 준다
function pump(){while(run<(B.on||W?PAR:2)&&Q.length){const f=Q.shift();run++;get(f).then(f.yes,f.no).finally(()=>{run--;pump()})}}
function add(u,p){
 let f=F.get(u);if(f)return f.done
 f={u,p,len:0,got:0,ok:false};F.set(u,f);f.done=new Promise((y,n)=>{f.yes=y;f.no=n});f.done.catch(()=>{})
 ask++;fetch(u,{method:'HEAD'}).then(r=>{if(r.ok&&!f.len)f.len=+r.headers.get('content-length')||0}).catch(()=>{}).finally(()=>{ask--})
 p?Q.unshift(f):Q.push(f);pump();return f.done}
// new Image 대신: 받는 동안에도 src 는 원래 주소로 보이고, decode() 는 다 받을 때까지 기다린다
B.img=u=>{const im=new Image,abs=new URL(u,location.href).href
 const p=add(u).then(()=>{delete im.src;delete im.decode;im.src=u})
 Object.defineProperty(im,'src',{configurable:true,get:()=>abs,set(v){delete im.src;delete im.decode;im.src=v}})
 im.decode=()=>p.then(()=>im.decode());p.catch(()=>{});return im}
// 로비 뒤에 받는 파일 (later.js). 못 받으면 다음에 다시 부를 수 있게 지운다
B.late=u=>{const p=add(u);p.catch(()=>F.delete(u));return p}
B.add=(L,p)=>L.forEach(u=>add(u,p))
// 게임이 더 넣을 파일이 없다고 알리면 다 받을 때까지 기다리는 약속을 준다. 그림이 아닌 것은 못 받아도 켜진다
B.all=()=>{sealed=true;return Promise.allSettled([...F.values()].map(f=>f.done)).then(()=>{B.on=false;try{localStorage.setItem(KEY,total())}catch{}})}
const total=(L=F.values())=>{let s=0;for(const f of L)s+=f.len;return s}
const got=(L=F.values())=>{let s=0;for(const f of L)s+=f.ok?f.len:Math.min(f.got,f.len);return s}
let W=null   // 전투 앞에서 기다리는 파일들
// ───── 화면: 로비와 같은 그림, 같은 자리의 제목. 메뉴가 나올 자리에 게이지 ─────
const css=document.createElement('style');css.textContent=`
@font-face{font-family:LoadD;src:url(fonts/diphylleia-latin.woff2) format("woff2");unicode-range:U+0000-00FF}
@font-face{font-family:LoadD;src:url(fonts/diphylleia-ko.woff2) format("woff2")}
.ld{position:absolute!important;inset:0!important;z-index:80;overflow:hidden;background:#15182b;container-type:size;text-align:left!important;color:#fff3f7!important;font:400 2cqw LoadD,serif!important;transition:opacity .45s;pointer-events:auto!important}
.ld .bg,.ld .lg{position:absolute;opacity:0;transition:opacity .5s}.ld .bg{inset:0;width:100%;height:100%}.ld .in{opacity:1}
/* 제목 자리: ui.js title() 의 logo(36,25), epi(70,282) */
.ld .lg{width:46.875cqw;background-size:46.875cqw 86.875cqw;background-repeat:no-repeat}.ld .l0{left:2.8125cqw;top:1.9531cqw;height:20.3125cqw}.ld .l1{left:5.4688cqw;top:22.0312cqw;height:4.375cqw;background-position:0 -20.4688cqw}
.ld .g{position:absolute;left:6.25%;top:55%;width:36%;opacity:0;transition:opacity .3s}
.ld .g.in{opacity:1}
.ld .n{font-size:5cqw;line-height:1;text-shadow:0 0 .5cqw #15182b}.ld .n small{font-size:2.6cqw;margin-left:.3cqw}
.ld .b{height:1.5cqw;margin:1.1cqw 0 .9cqw;background:#2b2a45;border:.22cqw solid #15101f;border-radius:.75cqw;overflow:hidden}
.ld .b i{display:block;height:100%;width:100%;background:#ff9dbc;transform:translateX(-100%)}
.ld .t{display:flex;justify-content:space-between;font-size:1.55cqw;text-shadow:0 0 .4cqw #15182b,0 0 .4cqw #15182b}
.ld.go .b i{animation:ldgo 1s ease-in-out infinite alternate}@keyframes ldgo{to{opacity:.55}}
.ld .t button{font:inherit;color:#15101f;background:#fff3e4;border:0;padding:.3cqw 1.4cqw;cursor:pointer}
.ld.wt{background:#0a0814;transition:opacity .25s}.ld.wt .g{left:32%;top:42%}`
document.head.append(css)
const GAUGE='<div class=g><div class=n><span>0</span><small>%</small></div><div class=b><i></i></div><div class=t><span class=m></span><span class=z></span></div></div>';box.host=box.parentElement
box.className='ld';box.innerHTML='<img class=bg alt=""><div class="lg l0"></div><div class="lg l1"></div>'+GAUGE
const el=s=>box.querySelector(s),num=el('.n span'),bar=el('.b i'),msg=el('.m'),mb=el('.z'),say=t=>{if(msg.textContent!==t)msg.textContent=t}
const BG='img/title-still.v1.jpg',MENU='img/title-menu.v2.webp'
{const g=el('.bg');g.onload=()=>g.classList.add('in');add(BG,1).then(()=>{g.src=BG})
 const m=new Image;m.onload=()=>box.querySelectorAll('.lg').forEach(e=>{e.style.backgroundImage='url('+MENU+')';e.classList.add('in')});add(MENU,1).then(()=>{m.src=MENU})
 B.add(['fonts/diphylleia-ko.woff2','fonts/diphylleia-latin.woff2'],1)
 const on=()=>el('.g').classList.add('in');Promise.race([Promise.all([document.fonts.load('20px LoadD','0%'),document.fonts.load('20px LoadD','받')]),wait(2500)]).then(on,on)}
let show=0,pt=performance.now(),phase=0
function frame(t){
 if(phase>1||bad)return
 const dt=Math.min(.1,Math.max(0,t-pt)/1000);pt=t
 const T=total(),known=sealed&&!ask,g=got(),end=known&&[...F.values()].every(f=>f.ok)
 const want=end?100:Math.min(99,g/Math.max(known?T:HINT,T,1)*100)
 // 숫자는 뒤로 가지 않고, 실제 값을 부드럽게 따라간다
 if(want>show)show=Math.min(want,show+Math.max((want-show)*(1-Math.exp(-dt*9)),dt*2))
 const p=Math.floor(show+1e-6);if(num.textContent!==''+p)num.textContent=p
 bar.style.transform='translateX('+(show-100)+'%)'
 mb.textContent=known?(Math.min(g,T)/1e6).toFixed(1)+' / '+(T/1e6).toFixed(1)+' MB':''
 if(end&&show>=100){if(!phase){phase=1;box.classList.add('go')}say('게임을 준비하고 있어요')}
 else say(t-last>6000?'인터넷이 느려요. 계속 받고 있어요':'게임을 받고 있어요')
 requestAnimationFrame(frame)}
requestAnimationFrame(frame)
// 로비가 실제로 그려진 뒤에 걷는다 (먼저 걷으면 첫 화면이 준비되는 동안 검은 화면이 보인다). 오래 걸려도 4초 뒤에는 걷는다
B.done=ready=>{const t0=performance.now();let n=0
 const off=()=>{phase=2;box.style.opacity=0;box.style.pointerEvents='none';setTimeout(()=>{box.remove();},500)}
 const see=()=>{let r=true;try{r=!ready||ready()}catch{}
  if(r)n++;if(n>2&&show>=100||performance.now()-t0>4000)off();else requestAnimationFrame(see)}
 requestAnimationFrame(see)}
// 전투에 필요한 그림이 덜 왔을 때: 어두운 화면에 같은 게이지. B.wait(주소들) 로 띄우고 B.wait(null) 로 걷는다
B.wait=L=>{
 if(!L){if(!W)return;const e=W.el;W=null;e.style.opacity=0;setTimeout(()=>e.remove(),300);return}
 if(!W){const e=document.createElement('div');e.className='ld wt';e.innerHTML=GAUGE;box.host.append(e)
  W={el:e,U:new Set,show:0,t:performance.now()};for(const u of L)W.U.add(u);const me=W
  // 0.25초 안에 끝나면 게이지 없이 지나간다
  setTimeout(()=>{if(W===me)e.querySelector('.g').classList.add('in')},250)
  const step=t=>{if(W!==me)return;const S=[...W.U].map(u=>F.get(u)).filter(Boolean),T=total(S),g=got(S),dt=Math.min(.1,(t-W.t)/1000);W.t=t
   const end=S.length&&S.every(f=>f.ok),want=end?100:S.length&&S.every(f=>f.len)?Math.min(99,g/T*100):0
   if(want>W.show)W.show=Math.min(want,W.show+Math.max((want-W.show)*(1-Math.exp(-dt*12)),dt*4))
   const q=s=>e.querySelector(s);q('.n span').textContent=Math.floor(W.show+1e-6);q('.b i').style.transform='translateX('+(W.show-100)+'%)'
   q('.m').textContent=t-last>6000&&!end?'인터넷이 느려요. 계속 받고 있어요':'다음 전투를 준비하고 있어요';q('.z').textContent=want?(g/1e6).toFixed(1)+' / '+(T/1e6).toFixed(1)+' MB':''
   requestAnimationFrame(step)};requestAnimationFrame(step)}
 for(const u of L)W.U.add(u)
 // 지금 필요한 것부터
 Q.sort((a,b)=>W.U.has(b.u)-W.U.has(a.u));pump()}
B.fail=()=>{bad=true;box.classList.remove('go');msg.textContent='받지 못한 파일이 있어요';mb.textContent='';const b=document.createElement('button');b.textContent='다시 받기';b.addEventListener('click',()=>location.reload());mb.append(b);el('.g').classList.add('in');b.focus()}
return B
})()
