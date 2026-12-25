// 이펙트 계속 보기 (사용자 12-24: 자연스러운 걸 계속 반복해서 보고 싶다)
// 녹화가 아니라 게임이 제 속도로 직접 움직인다. 연습 모드의 끝없는 옥상에서 동작을 이어 가므로 되돌아가는 이음매가 없다
;(()=>{
const Q=new URLSearchParams(location.search),MV=[['all','전부 이어서'],['punch','주먹'],['kick','발차기'],['sup','필살기']]
// k=키 연타 [키, 횟수], c=커맨드 기술, m=기본 기술, w=쉬는 틱
const Z=['KeyZ',4],X=['KeyX',4]
const RUN={punch:[{k:Z},{c:'upper'},{c:'over'},{c:'rush'},{c:'inside'},{m:'rush'}],kick:[{k:X},{m:'spin'},{c:'spin'},{m:'axe'},{c:'sweep'},{f:1}],sup:[{s:'gale'},{s:'storm'}],
 all:[{k:Z},{c:'upper'},{k:X},{m:'spin'},{c:'over'},{c:'spin'},{s:'gale'}]}
let set=FITSETS.some(a=>a[0]===Q.get('set'))?Q.get('set'):'olive',mv=RUN[Q.get('mv')]?Q.get('mv'):'all',will=Q.get('will')==='1',old=Q.get('hit')==='old',on=false,busy=0,dn=0,i=0,cur=null,calm=0,n=0,down=null,cam=null
// 2.5D 화면은 확대를 이 비율로 줄여서 쓴다 (stage25.js ZOOM)
const Z25=.4

const css=document.createElement('style');css.textContent=`#testbadge,#cmp,.sol-hud,#tc{display:none!important}
body{display:block!important;background:#1b1430!important;height:auto!important;min-height:100dvh;overflow:auto!important}
main{width:min(100vw,calc((100dvh - 241px)*1.7778))!important;margin:0 auto;box-shadow:none!important}main canvas{pointer-events:none}
#fxd{position:relative;z-index:200;box-sizing:border-box;max-width:980px;margin:0 auto;padding:10px 12px 14px;font-family:Diph,Petal,serif;color:#fff6fb}
#fxd div{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 6px;padding:5px 0}#fxd div+div{border-top:1px solid #ffffff22}
#fxd button{font:inherit;font-size:19px;line-height:1;min-height:44px;padding:0 14px;color:#d9cfe6;background:none;border:0;border-radius:8px;cursor:pointer;touch-action:manipulation}#fxd button.busy{opacity:.55}@media(max-width:480px){#fxd button{font-size:17px;padding:0 9px}}
#fxd button:hover{color:#fff}#fxd button[aria-pressed=true]{color:#ff9dbb}#fxd button:focus-visible{outline:2px solid #ff9dbb;outline-offset:-2px}
@media(max-height:480px) and (orientation:landscape){main{width:min(100vw,calc((100dvh - 56px)*1.7778))!important}#fxd{display:flex;justify-content:center;max-width:none;padding:2px 4px}#fxd div{flex-wrap:nowrap;gap:0;padding:4px 0}#fxd div+div{border-top:0;border-left:1px solid #ffffff22}#fxd button{font-size:16px;padding:0 9px;white-space:nowrap}}`
document.head.append(css)
const box=document.createElement('div');box.id='fxd';document.querySelector('main').after(box)
// 게임은 화면 터치를 막아 두므로 버튼 쪽 터치는 게임에 넘기지 않는다
for(const e of ['touchstart','touchmove','touchend'])box.addEventListener(e,ev=>ev.stopPropagation(),{passive:true})
const row=(items,get,go)=>{const d=document.createElement('div');for(const [id,t] of items){const b=document.createElement('button');b.type='button';b.upd=()=>{const o=get()===id;b.setAttribute('aria-pressed',String(o));b.textContent=t;b.classList.toggle('busy',o&&busy>0&&!!FITSETS.find(a=>a[0]===id))};b.onclick=()=>{go(id);upd()};d.append(b)}box.append(d);return d}
const upd=()=>box.querySelectorAll('button').forEach(b=>b.upd()),url=()=>history.replaceState(null,'',`fx.html?set=${set}&mv=${mv}${will?'&will=1':''}${old?'&hit=old':''}`)
row(FITSETS.map(a=>[a[0],a[1]]),()=>set,v=>{set=v;url();dress()})
row([[false,'평소'],[true,'각성']],()=>will,v=>{will=v;url()})
row([[false,'새 타격 반동'],[true,'예전 흔들림']],()=>old,v=>{old=v;HITPUSH=!v;url()});HITPUSH=!old
row(MV,()=>mv,v=>{mv=v;url();i=0;if(cur&&!cur.s)cur=null})
upd()
const dress=async()=>{const me=++dn;busy=1;upd();Object.assign(FIT,FITSETS.find(a=>a[0]===set)[3]);fitSave();try{await fitApply()}catch(e){console.warn('[의상]',e)}if(me===dn){busy=0;upd()}}

// 화면에는 싸움만 남긴다. 소리와 조작은 끈다
hud=pracPanel=topIcons=pause=function(){}
for(const e of ['keydown','keyup'])addEventListener(e,ev=>{if(!ev.target.closest?.('#fxd'))ev.stopImmediatePropagation()},true)
const start=()=>{muted=true;try{volApply()}catch{}startPractice();mode='game';pracFold=true;G.zoom=1.5;on=true}
const mash=()=>{const [k,c]=cur.k;if(down&&n-down[1]>=3){release(down[0]);down=null}if(cur.i<c&&n%13===0){cur.i++;down=[k,n];press(k)}return cur.i>=c&&!down}
let bk=null,bn=0   // 각성 순간 연출도 9초마다 다시 보여 준다
const {tick:t0,updCam:u0}={tick,updCam}
updCam=function(){u0();if(!on||!G.p)return
 // 둘이 늘 화면 가운데에 크게 보이게 따라간다. 필살기는 위아래로 넓게 쓰므로 조금 물러난다
 const p=G.p,e=G.ents[0],sup=G.kf||cur&&cur.s,Z=sup?1.15:1.7,mid=e?clamp((p.x+e.x)/2,p.x-130,p.x+130):p.x,ty=GY+p.z-(sup?225:135+min(120,p.y*.35))
 cam??={x:mid,y:ty,z:Z};cam.x+=(mid-cam.x)*.1;cam.y+=(ty-cam.y)*.08;cam.z+=(Z-cam.z)*.05
 const z=cam.z,h=360/z,y=clamp(cam.y,h,720-h);G.zret=0;G.zoom=window.R25&&R25.on?1+(z-1)/Z25:z;G.zfx=(640-(cam.x-G.cam)*z)/(1-z);G.zfy=(360-y*z)/(1-z)}
tick=function(){
 if(on&&mode==='game'&&G.p){const p=G.p,e=G.ents[0];n++;p.will=will?{t:0,T:1e9}:null;if(will&&(bk!==FIT.fx||n-bn>540)&&!busy){bk=FIT.fx;bn=n;G.willBoom=G.tick}if(!will)bk=null;p.awk=will?100:0;p.sp=100;p.hp=p.max;if(e)e.hp=e.maxhp
  const idle=['idle','walk','run'].includes(p.st);calm=idle&&!G.kc&&!G.kf&&!G.hd&&e&&['idle','walk'].includes(e.st)&&abs(e.x-p.x)<190?calm+1:0;if(idle&&e&&['idle','walk'].includes(e.st)&&G.prac)G.prac.still=99
  // 쓰러진 상대는 바로 일어나 제자리로 온다 (기다리는 시간을 줄인다)
  if(idle&&e){if(e.st==='down')e.dhold=min(e.dhold??99,8);if(e.st==='getup')e.wFs=1.5;}
  if(cur){const fin=cur.k?mash():true;if(fin&&n-cur.n>(cur.s&&__fxd.gap||20)&&calm>6)cur=null}
  else if(calm>10){const L=RUN[mv];cur={...L[i%L.length],i:0,n};i++;p.str=null;e.inv=0;p.face=e.x>=p.x?1:-1
   if(cur.f)kcTry(12);else if(cur.c)cStart(cur.c,true);else if(cur.m)startMove(cur.m);else if(cur.s)cStart(cur.s,true)}
  if(G.kc)G.kc.want=true
  // 멈춘 채 남으면 다음 동작으로 넘어간다
  if(cur&&n-cur.n>700){cur=null;pracReset()}}
 t0()}
// 60Hz 화면에서는 한 장에 꼭 한 틱씩 움직이게 화면 시각의 잔떨림을 고른다 (안 그러면 가끔 한 장은 멈추고 다음 장은 두 칸 간다)
const c0=clock,F=1000/60;let last=0,vt=0
clock=function(ts){const d=last?ts-last:0,k=Math.round(d/F);last=ts;vt=vt?vt+(k>0&&k<4&&abs(d-k*F)<2.5?k*F+.001:d):ts;c0(vt)}
const wait=setInterval(()=>{if(mode==='title'&&!document.querySelector('#loading')){clearInterval(wait);dress().then(start)}},120)
// 영상을 찍을 때 쓴다 (fx-trial/src/viewer/film.mjs)
window.__fxd=()=>({set,mv,cur,n,i,calm,on});__fxd.wear=v=>{set=v;return dress()}
})()
