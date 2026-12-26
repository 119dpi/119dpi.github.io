// ── 새 버전 알림 (사용자 2026-12-25: 버전이 올라가도 베타테스터들이 모른다. 자동으로 알려 주고, 업데이트 버튼을 누르면 바뀌게) ──
// 배포할 때 따로 할 일은 없다: 서버의 index.html을 다시 읽어, 지금 페이지에 없는 스크립트·스타일(game.vN.js, settings.js?v=N …)이 있으면 새 버전이다.
// 로비에서만 확인하고 로비에서만 띄운다 (전투·이야기는 방해하지 않는다). 저장(localStorage)은 건드리지 않는다.
// game.*.js 뒤에 불러온다. 게임 파일의 mode, title, titleKey, ui, dtxt 등을 그대로 쓴다. 본판·테스트판이 같은 파일
const UPD=(()=>{
const DEMO=TSITE&&/[?&]upd=demo/.test(location.search)   // 테스트판 주소에 ?upd=demo: 새 버전이 없어도 창을 보여 준다
const EVERY=120e3,GAP=20e3,PAGE=location.pathname,MARK='afterrain-upd:'+PAGE
const S={ver:'',on:false,later:false,sel:0,t:0,busy:false,err:'',last:-1e9,checking:false,was:''}
const abs1=u=>new URL(u,location.href).href
const have=new Set([...document.querySelectorAll('script[src],link[rel=stylesheet]')].map(e=>abs1(e.getAttribute('src')||e.getAttribute('href'))))
const load=(u,cache)=>fetch(u,{cache,signal:AbortSignal.timeout?.(20000)}).then(r=>{if(!r.ok)throw Error(r.status);return r.text()})
// 새로 생긴 파일 목록. 게임 스크립트가 없는 페이지(접속 로그인 화면, 오류 화면)는 새 버전으로 치지 않는다
function news(html){const d=new DOMParser().parseFromString(html,'text/html'),L=[...d.querySelectorAll('script[src],link[rel=stylesheet]')].map(e=>abs1(e.getAttribute('src')||e.getAttribute('href')))
 return L.some(u=>/\/game\.\w+\.js/.test(u))?{all:L,add:L.filter(u=>!have.has(u))}:{all:[],add:[]}}
async function check(){
 if(DEMO){S.ver='TEST v'+(+GAMEVER.slice(1)+1)+' (예시)';return}
 if(S.checking||S.busy||document.hidden||performance.now()-S.last<GAP)return
 S.checking=true;S.last=performance.now()
 try{const n=news(await load(PAGE,'no-store'));if(!n.add.length){S.ver='';return}
  // 새 파일까지 다 올라왔는지 확인하면서 미리 받아 둔다 (누르면 금방 바뀐다)
  const T=await Promise.all(n.add.map(u=>load(u,'default').then(t=>[u,t]))),g=n.all.find(u=>/\/game\.\w+\.js/.test(u)),src=T.find(([u])=>u===g)?.[1]||''
  S.ver=(TSITE?(g.match(/game\.(v\d+)\.js/)||[])[1]?.replace(/^/,'TEST '):(src.match(/BETAV='([^']+)'/)||[])[1])||'새 버전'
 }catch{}finally{S.checking=false}}
async function go1(){
 if(S.busy)return
 S.busy=true;S.err='';sfx('j-swing-jab',.45)
 try{
  const n=news(await load(PAGE,'reload'))   // 브라우저에 남은 옛 index.html을 새것으로 바꾼다
  if(!n.all.length)throw Error('page')
  if(DEMO){location.replace(PAGE);return}
  let tried='';try{tried=sessionStorage.getItem(MARK);sessionStorage.setItem(MARK,n.all.join())}catch{}
  // 한 번 새로고침했는데도 옛 화면이면 주소를 바꿔 확실히 새로 받는다
  if(tried===n.all.join())location.replace(PAGE+'?u='+Date.now());else location.reload()
 }catch{S.busy=false;S.err='받지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요';beep(240,180,.25,.08)}}
function pick(i){S.sel=i;if(i)later();else go1()}
function later(){if(S.busy)return;S.on=false;S.later=true;sfx('j-step-19',.4)}
function show(){S.on=true;S.later=false;S.sel=0;S.t=time;S.err=''}
function key(k){
 if(S.busy||time-S.t<.4)return   // 메뉴를 누르던 손에 바로 눌리지 않게
 if(['ArrowUp','KeyW','ArrowDown','KeyS','ArrowLeft','ArrowRight'].includes(k)){S.sel=1-S.sel;sfx('j-step-19',.5)}
 else if(['Escape','Backspace','KeyX'].includes(k))later()
 else if(['Enter','KeyZ','Space'].includes(k))pick(S.sel)}
// 상점, 일시정지와 같은 먹색 판 (사용자 2026-12-25: 전체 ui 통일). 고른 줄은 크림색
function popup(){
 const t=glOpen('update')&&(time-S.t)*60,w=560,h=S.busy?250:330,x=(W-w)/2,y=round((720-h)/2),lean=v=>(360-v)*GL.k,now=TSITE?'TEST '+GAMEVER:BETAV
 push();glPanel(x,y,w,h,t,true)
 glIn(t,10,()=>{ctx.save();ctx.translate(x+44+lean(y+52),y+60);ctx.rotate(-.021);gbig('UPDATE',0,0,76);ctx.restore()})
 glIn(t,14,()=>{gfit(S.ver==='새 버전'?'새 버전이 나왔어요':now+'  →  '+S.ver,x+46+lean(y+122),y+122,23,w-90,GL.txt)
  gfit(S.err||'저장한 진행은 그대로 남아요',x+46+lean(y+156),y+156,19,w-90,S.err?GL.rose:GL.mute)})
 if(S.busy)gtxt('업데이트하는 중',x+46+lean(y+204),y+204,28,GL.txt,'left',1)
 else glIn(t,16,()=>{const y0=y+192,cx=i=>x+36+lean(y0+i*58+25),L=['업데이트','나중에']
  L.forEach((_,i)=>{if(ui(cx(i),y0+i*58,w-72,52,()=>{if(time-S.t>=.4)pick(i)})&&ptMoved&&S.sel!==i){S.sel=i;sfx('j-step-19',.4)}})
  glCursor(cx(S.sel),y0+S.sel*58+3,w-72,46);L.forEach((n,i)=>gtxt(n,cx(i)+36,y0+i*58+27,i===S.sel?31:28,i===S.sel?GL.dark:GL.txt,'left',1))},0,0)
 pop()}
const clear1=()=>mode==='title'&&!EPSEL.on&&!(typeof CLOSET!=='undefined'&&CLOSET.s.on)&&!tPress&&!settingsOpen()&&editor.style.display!=='flex'
title=(f=>function(){
 if(mode!=='title'){f();return}
 if(!S.on&&S.ver&&!S.later&&clear1())show()
 if(!S.on){f()
  if(S.ver&&S.later&&clear1()){const o=ui(1110,124,140,44,show);gtxt('업데이트 있음',1242,146,20,o?'#fff':GL.rose,'right',1)}
  return}
 const l=ptLive;ptLive=false;f();ptLive=l;buttons=[];popup()   // 창 뒤의 메뉴는 마우스에 반응하지 않는다
})(title)
titleKey=(f=>function(k){S.on?key(k):f(k)})(titleKey)
// 전투나 이야기를 마치고 로비로 돌아오면 다시 알려 준다
setInterval(()=>{if(mode==='title'){if(S.was!=='title')S.later=false;if(S.was!=='title'||performance.now()-S.last>EVERY)check()}S.was=mode},500)
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&mode==='title')check()})
return {S,check}
})()
