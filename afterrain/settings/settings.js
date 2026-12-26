(()=>{
'use strict'
const root=new URL('.',document.currentScript.src).href
// 창 모양 파일을 미리 받아 둔다 (누르면 바로 뜨게)
const css=root+'settings.css?v=21'
fetch(css).catch(()=>{})
const names=['위','왼쪽','아래','오른쪽','펀치','킥','점프','위빙','회오리','콤보 목록']
const directions=['up','left','down','right']
const actionIcons=['punch','kick','jump','weave','spin','combo']
// 게임 기본값 (팩 캡처의 J·LT는 예시라 게임 기본 Z·X 배치로)
const original={fx:90,rain:60,music:60,mute:false,vibration:true,keys:['ArrowUp','ArrowLeft','ArrowDown','ArrowRight','KeyZ','KeyX','KeyC','KeyA',null,'KeyL'],pad:[2,3,0,1,4,8]}
const glyph={ArrowUp:'↑',ArrowLeft:'←',ArrowDown:'↓',ArrowRight:'→',Space:'Space',ShiftLeft:'L Shift',ShiftRight:'R Shift',AltLeft:'L Alt',AltRight:'R Alt',ControlLeft:'L Ctrl',ControlRight:'R Ctrl',Backquote:'~',Minus:'−',Equal:'=',Backslash:'\\',BracketLeft:'[',BracketRight:']',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/'}
function defs(){const o=copy(original);if(window.AR_KEYDEF)o.keys=window.AR_KEYDEF.slice();return o}
function code(k){return glyph[k]||k.replace(/^Key|^Digit/,'')}
const copy=o=>JSON.parse(JSON.stringify(o))
const img=(name,text='')=>'<img draggable="false" alt="'+text+'" src="'+root+'assets/svg/'+name+'.svg?v=3">'
function keycap(k){return '<kbd class="'+(k.length>5?'long':'')+'">'+k+'</kbd>'}
const btn=(text,big=false)=>'<span class="trig'+(big?' lg':'')+'">'+text+'</span>'
const padlabels=['A / ×','B / ○','X / □','Y / △','LB / L1','RB / R1','LT / L2','RT / R2','SELECT','START','LS / L3','RS / R3']
function symbols(n){
 let sep='<span class="sep">/</span>'
 if(n<4)return img('pad-'+'abxy'[n])+sep+img('pad-'+['cross','circle','square','triangle'][n])
 if(n==8||n==9)return btn(padlabels[n],true)
 return padlabels[n].split(' / ').map(a=>btn(a)).join(sep)
}
function init({parent=document.body,value,storeKey='afterrain.settings.v1',onApply=()=>{},onClose=()=>{},custom=null}={}){
 const host=document.createElement('div');host.className='ar-settings'
 // 모양 파일이 오기 전에는 자리를 차지하지 않고 보이지도 않는다 (사용자 12-25: 화면이 쭉 늘어났다가 설정창이 켜지는 버그)
 host.style.cssText='position:absolute;inset:0;overflow:hidden;visibility:hidden'
 parent.append(host);host.hidden=true
 let styled=false
 const dom=host.attachShadow({mode:'open'}),$=s=>dom.querySelector(s),$$=s=>[...dom.querySelectorAll(s)]
 const read=()=>{
 let o
 try{o=value||JSON.parse(localStorage.getItem(storeKey))}catch{}
 if(!o)return defs()
 let d=defs()
 for(let name of ['fx','music','rain'])if(Number.isInteger(o[name]))d[name]=Math.max(0,Math.min(100,o[name]))
 for(let name of ['mute','vibration','stage3d'])if(typeof o[name]==='boolean')d[name]=o[name]
 if(o.keys?.length===10&&Array.isArray(o.keys)&&o.keys.every((k,i)=>k===null&&i===8||typeof k==='string'&&/^[A-Za-z0-9]{1,20}$/.test(k)))d.keys=o.keys.slice()
 if(o.pad?.length===6&&Array.isArray(o.pad)&&o.pad.every(k=>Number.isInteger(k)&&k>=0&&k<=11))d.pad=o.pad.slice()
 return d
 }
 let saved=read(),draft=copy(saved),mode=null,backTo=null,caller=null,toastT=0,raf=0,prevButtons=[],padIndex=null,padReady=false,lastAxis=0
 const levels=[['fx','효과음','effect'],['rain','빗소리','rain'],['music','음악','music']]
 const label=(n,t)=>'<span class="label">'+img(n)+t+'</span>'
 const toggle=(id,t)=>'<button class="switch" role="switch" data-toggle="'+id+'">'+t+img('switch-on')+'</button>'
 dom.innerHTML=`<link rel="stylesheet" href="${css}"><div class="shade"></div>
 <div class="shell" role="dialog" aria-modal="true" aria-labelledby="ar-heading">
 <div class="basic">
 <header><h1 id="ar-heading">설정</h1><button id="dismiss">닫기 <kbd>Esc</kbd></button></header>
 <article>
 <section class="audio">
 ${typeof saved.stage3d==='boolean'?'<div class="between view"><h2>화면</h2>'+toggle('stage3d','2.5D 무대')+'</div>':''}<div class="between"><h2>사운드</h2>${toggle('mute','전체 음소거')}</div>
 <div class="levels">${levels.map(([name,t,icon])=>'<label><div class="volhead"><span>'+img(icon)+t+'</span><output id="n-'+name+'"></output></div><input type="range" min="0" max="100" step="1" aria-label="'+t+'" id="'+name+'"></label>').join('')}</div>
 <div class="padArea"><div class="between"><h2>게임패드</h2><span class="status">연결 대기</span></div>
 <div class="padBody">${img('pad-on')}<div>${toggle('vibration',(typeof rumbleMode==='function'&&rumbleMode()==='device')?'진동 (기기 모터)':'패드 진동')}<button class="test">${img('vibe')}진동 테스트</button></div></div></div>
 </section>
 <section class="bind">
 <div class="between"><h2>조작 설정</h2><div class="hint">바꿀 칸을 선택하고 새 키나 버튼을 누르세요.</div></div>
 <div class="row hdr"><span>동작</span>${label('keyboard','키보드')}${label('pad','게임패드')}</div>
 <div class="row movement"><div class="bindlabel">${img('move')}이동</div>
 <div class="arrows">${directions.map((d,i)=>'<button data-key="'+i+'"></button>').join('')}</div>
 <div class="padmove" title="이동 방향은 십자키와 왼쪽 스틱을 함께 사용합니다.">${img('dpad','십자키')}또는${img('stick','왼쪽 스틱')}</div></div>
 ${actionIcons.map((icon,i)=>'<div class="row"><div class="bindlabel">'+img(icon)+names[i+4]+'</div><button class="cell" data-key="'+(i+4)+'"></button><button class="cell" data-pad="'+i+'"></button></div>').join('')}
 </section>
 </article>
 <footer><button class="base" id="reset">${img('reset')}기본값 복원</button><span id="feedback" role="status"></span>${custom?'<button class="action" id="fitopen"><b>캐릭터 커스터마이징<em>BETA</em></b></button>':''}<div class="actions"><button class="action" id="cancel">취소</button><button class="action" id="save">적용</button><button class="action primary" id="ok">${img('check')}확인</button></div></footer>
 </div>
 ${custom?`<div class="fitv" hidden>
 <header><div class="line"><h1>캐릭터 커스터마이징</h1><em>BETA</em></div><button id="fitback">설정으로 <kbd>Esc</kbd></button></header>
 <div class="fitbody"><div class="fitpv"><canvas id="fitcv" width="744" height="700"></canvas><div class="poses">${custom.poses.map(([k,t])=>'<button data-pose="'+k+'">'+t+'</button>').join('')}</div></div>
 <div class="fitopts">${custom.rows.map(r=>'<div class="fitrow"><h2>'+r.name+'</h2><div class="chips'+(r.cols?' c'+r.cols:'')+'">'+r.items.map(([k,t,c])=>'<button data-fit="'+r.id+'" data-v="'+k+'"><i style="background:'+c+'"></i>'+t+'</button>').join('')+'</div></div>').join('')}</div><div class="fitend"><p id="fitmsg" role="status"></p><button class="action primary" id="fitok">${img('check')}적용</button></div></div>
 </div>`:''}
 <div id="veil" hidden><div class="modal" role="alertdialog" aria-labelledby="prompt"><h3 id="prompt"></h3><p></p><div class="line"><button id="no" class="action">취소</button><button id="yes" class="action primary">확인</button></div></div></div>
 </div>`
 const show=()=>{host.style.visibility='';host.classList.add('opening');setTimeout(()=>host.classList.remove('opening'),620)}
 const link=$('link');link.onload=link.onerror=()=>{styled=true;if(!host.hidden)show()}
 const fit=()=>host.style.setProperty('--s',Math.min(host.clientWidth/1280,host.clientHeight/720))
 const observer=new ResizeObserver(fit);observer.observe(host)
 const focus=el=>el?.focus({preventScroll:true})
 function toast(t){clearTimeout(toastT);$('#feedback').textContent=t;toastT=setTimeout(()=>$('#feedback').textContent='',Math.max(3100,t.length*80))}
 function level(name){
 const range=$('#'+name),v=draft[name]
 range.value=v;range.style.setProperty('--p',v+'%')
 $('#n-'+name).textContent=v
 }
 function render(){
  levels.forEach(([n])=>level(n))
  $('.levels').classList.toggle('muted',draft.mute)
  for(let t of $$('[data-toggle]')){
   const b=draft[t.dataset.toggle];t.setAttribute('aria-checked',String(b));t.querySelector('img').src=root+'assets/svg/switch-'+(b?'on':'off')+'.svg?v=3'
  }
  $('.padBody>img').src=root+'assets/svg/pad-'+(draft.vibration?'on':'off')+'.svg?v=3'
  $('.test').disabled=!draft.vibration
  for(let el of $$('[data-key]')){
   let i=+el.dataset.key,k=draft.keys[i],t=k?code(k):'Z + X'
   el.title=names[i]+'  ·  '+t;el.setAttribute('aria-label',names[i]+' 키보드 '+t)
   if(i<4){
    el.innerHTML=k.startsWith('Arrow')?img(k.slice(5).toLowerCase()):''
    if(!k.startsWith('Arrow'))el.textContent=t
    el.style.fontSize=(t.length>4?'10':'15')+'px'
   }else el.innerHTML=k?keycap(t):'<kbd class="small">Z</kbd><span class="sep">+</span><kbd class="small">X</kbd>'
  }
  for(let el of $$('[data-pad]')){
   const i=+el.dataset.pad,n=draft.pad[i];el.innerHTML=symbols(n)
   el.setAttribute('aria-label',names[i+4]+' 패드 '+padlabels[n])
  }
 }
 function popup(title,body,cb,bind=null){
  if(!mode)backTo=dom.activeElement
  mode={cb,bind}
  $('#prompt').textContent=title;$('.modal p').textContent=body
  $('#veil').hidden=false;$('.basic').inert=true;$('#yes').hidden=!cb
  $('#yes').textContent=bind?'단축키 해제':'확인'
  focus($('#no'))
 }
 function popdown(){
  mode=null;$('#veil').hidden=true;$('.basic').inert=false;focus(backTo)
 }
 // 캐릭터 커스터마이징 화면: 고르면 바로 저장되고 게임 그림에 바로 입힌다
 let fitOn=false,pose='idle',poseT=0,pick=0
 const FITMSG='고른 옷은 바로 입혀 봐요. 솔을 눌러도 바뀌어요.'
 function fitMarks(){
  for(const b of $$('[data-fit]'))b.setAttribute('aria-pressed',String(custom.get(b.dataset.fit)===b.dataset.v))
  for(const b of $$('[data-pose]'))b.setAttribute('aria-pressed',String(b.dataset.pose===pose))
 }
 function fitPick(id,v){
  if(custom.get(id)===v)return
  const n=++pick;$('#fitmsg').textContent='게임에 입히는 중...'
  custom.set(id,v).then(()=>{if(n===pick)$('#fitmsg').textContent='입혔어요.'},()=>{if(n===pick)$('#fitmsg').textContent='그림을 다 불러오지 못했어요. 연결을 확인하고 다시 골라 주세요.'})
  fitMarks()
 }
 function fitNext(id){const L=custom.rows.find(r=>r.id===id).items,i=L.findIndex(a=>a[0]===custom.get(id));fitPick(id,L[(i+1)%L.length][0])}
 function fitView(on){
  if(!custom||fitOn===on)return
  fitOn=on;$('.fitv').hidden=!on;$('.basic').hidden=on
  if(on){custom.open();pose='idle';poseT=performance.now();$('#fitmsg').textContent=FITMSG;fitMarks();fitTick();focus($('[data-fit][aria-pressed=true]'))}else focus($('#fitopen'))
 }
 function fitTick(){if(!fitOn||host.hidden)return;const c=$('#fitcv');custom.draw(c.getContext('2d'),c.width,c.height,pose,(performance.now()-poseT)/1000);requestAnimationFrame(fitTick)}
 if(custom){
  $('#fitopen').onclick=()=>fitView(true);$('#fitback').onclick=()=>fitView(false)
  // 적용: 고른 옷은 이미 저장돼 있으니 창까지 닫는다. 설정에 저장 안 한 변경이 있으면 설정 창으로 돌아간다
  $('#fitok').onclick=()=>dirty()?fitView(false):close()
  for(const b of $$('[data-fit]'))b.onclick=()=>fitPick(b.dataset.fit,b.dataset.v)
  for(const b of $$('[data-pose]'))b.onclick=()=>{pose=b.dataset.pose;poseT=performance.now();fitMarks()}
  $('#fitcv').onclick=e=>{if(pose!=='idle')return;const r=e.target.getBoundingClientRect(),y=(e.clientY-r.top)/r.height;if(y>.83)fitNext('shoe');else if(y>.56)fitNext('leg');else if(y>.42&&custom.rows.some(r=>r.id==='skirt'))fitNext('skirt');else if(y>.24&&y<=.42&&custom.rows.some(r=>r.id==='jacket'))fitNext('jacket');else if(y<.3&&custom.rows.some(r=>r.id==='hair'))fitNext('hair')}
 }
 function rebind(type,i){
 const kb=type==='keys',name=names[kb?i:i+4]
 let text=kb?'지정할 키를 누르세요.':'연결된 게임패드에서 버튼을 누르세요.'
 if(!kb&&padIndex===null)text='게임패드를 연결하고 지정할 버튼을 누르세요.'
 if(kb&&i===8)text+='\n기본 조합은 Z + X입니다.'
 text+='\nEsc로 취소할 수 있어요.'
 popup(name+' · '+(kb?'키보드':'게임패드'),text,kb&&i===8&&draft.keys[8]?()=>{draft.keys[8]=null;render()}:null,{type,i})
 }
 function record(k){
  let {type,i}=mode.bind,a=draft[type],j=a.indexOf(k),offset=type==='keys'?0:4
  if(j===i){popdown();return}
  const change=()=>{if(j>=0)a[j]=a[i];a[i]=k;render();toast('변경을 저장하려면 적용이나 확인을 누르세요.')}
  if(j>=0){
   if(a[i]===null){$('.modal p').textContent=names[j+offset]+'에 사용 중이에요. 다른 키를 누르세요.';return}
   popup('입력 교환',names[j+offset]+'에 지정된 입력입니다.\n'+names[i+offset]+'과 서로 바꿀까요?',change)
  }else{popdown();change()}
 }
 function close(){
  if(host.hidden)return
  if(mode)popdown()
  if(fitOn)fitView(false)
  host.hidden=true;cancelAnimationFrame(raf);clearTimeout(toastT);focus(caller);onClose(copy(saved))
 }
 const dirty=()=>JSON.stringify(saved)!==JSON.stringify(draft)
 function dismiss(){
  if(mode)return popdown()
  if(fitOn)return fitView(false)
  if(!dirty())return close()
  popup('변경 사항 취소','변경한 내용을 저장하지 않고 닫을까요?',close)
 }
 function save(){
  saved=copy(draft)
  let ok=true
  try{localStorage.setItem(storeKey,JSON.stringify(saved))}catch{ok=false}
  onApply(copy(saved));host.dispatchEvent(new CustomEvent('afterrain:apply',{bubbles:true,detail:copy(saved)}))
  toast(ok?'설정을 저장했어요.':'이번 실행에만 적용했어요.')
 }
 $('#no').onclick=popdown
 $('#yes').onclick=()=>{let cb=mode?.cb;popdown();cb?.()}
 $('#cancel').onclick=$('#dismiss').onclick=dismiss
 $('#reset').onclick=()=>popup('기본값 복원','사운드, 진동, 조작 설정을 기본값으로 되돌릴까요?',()=>{draft=defs();if(typeof saved.stage3d==='boolean')draft.stage3d=true;render();toast('기본값을 불러왔어요. 적용이나 확인을 눌러 저장하세요.')})
 $('#save').onclick=save
 $('#ok').onclick=()=>{if(dirty())save();close()} // 확인: 바꾼 것이 있으면 저장하고 닫는다
 for(let [name]of levels)$('#'+name).oninput=e=>{draft[name]=Number(e.target.value);level(name)}
 for(let el of $$('[data-toggle]'))el.onclick=()=>{let key=el.dataset.toggle;draft[key]=!draft[key];render()}
 for(let el of $$('[data-key]'))el.onclick=()=>rebind('keys',+el.dataset.key)
 for(let el of $$('[data-pad]'))el.onclick=()=>rebind('pad',+el.dataset.pad)
 function pads(){try{return Array.from(navigator.getGamepads?.()||[]).filter(Boolean)}catch{return []}}
 $('.test').onclick=async()=>{
  const icon=$('.padBody>img');icon.classList.remove('rumble');void icon.offsetWidth;icon.classList.add('rumble')
  const pad=pads().find(p=>p.index===padIndex)
  const info=r=>{const va=pad&&(pad.vibrationActuator||pad.hapticActuators?.[0]);return ' [기기진동 '+(typeof navigator.vibrate==='function'?'있음':'없음')+(r===undefined?'':', 결과 '+r)+', 화면터치 '+(navigator.userActivation?(navigator.userActivation.hasBeenActive?'함':'안함'):'?')+', 패드 '+(pad?'있음':'없음')+', 패드진동 '+(va?'있음':'없음')+']'}
  let vr
  const dev=()=>typeof navigator.vibrate==='function'&&(vr=navigator.vibrate([380]))
  if(!pad)return dev()?toast('기기 진동으로 울렸어요.'+info(vr)):toast('게임패드를 연결하고 아무 버튼이나 눌러 주세요.'+info(vr))
  try{
    const va=pad.vibrationActuator||pad.hapticActuators?.[0]
    if(va?.playEffect){const status=await va.playEffect('dual-rumble',{startDelay:0,duration:380,strongMagnitude:.65,weakMagnitude:.45});if(status==='complete')return toast('진동 테스트 완료')}
    else if(va?.pulse&&await va.pulse(.6,380))return toast('진동 테스트 완료')
  }catch{}
  if(typeof rumbleNoPad!=='undefined')rumbleNoPad=true
  if(dev())return toast('패드에 진동 기능이 없어서 기기 진동으로 대신 울려요. 안 느껴지면 기기 설정의 진동을 확인해 주세요.'+info(vr))
  toast('진동을 쓸 수 없어요. 화면을 한 번 터치한 뒤 다시 눌러 보세요.'+info(vr))
 }
 function targets(){return [...(mode?$('#veil'):fitOn?$('.fitv'):$('.basic')).querySelectorAll('button,input')].filter(b=>!b.hidden&&!b.disabled)}
 function navigate(d){
  const el=dom.activeElement,list=targets()
  if(!el||!list.includes(el))return focus(list[0])
  const horizontal=d==='left'||d==='right',sign=d==='up'||d==='left'?-1:1
  if(horizontal&&el.type==='range'){el.stepUp(sign*5);el.dispatchEvent(new Event('input'));return}
  const point=b=>{const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}
  const [x,y]=point(el);let best=Infinity,result
  for(let b of list){
   let [X,Y]=point(b),a=(horizontal?X-x:Y-y)*sign,c=Math.abs(horizontal?Y-y:X-x)
   if(a<3||a<c*.15)continue
   let score=a+c*2.7
   if(score<best){result=b;best=score}
  }
  if(result){focus(result);result.classList.add('nav')}
 }
 dom.addEventListener('focusout',e=>e.target.classList.remove('nav'))
 function keydown(e){
  if(host.hidden)return
  e.stopImmediatePropagation()
  if(e.metaKey||e.ctrlKey&&e.code!=='ControlLeft'&&e.code!=='ControlRight')return
  const k=e.code
  e.preventDefault()
  if(e.repeat&&!k.startsWith('Arrow'))return
  if(k==='Escape')return dismiss()
  if(mode?.bind){
    if(mode.bind.type==='keys'&&k&&k!=='Unidentified'&&k!=='Tab'&&!e.repeat&&!['Enter','NumpadEnter'].includes(k))record(k)
    else if(k==='Tab'||k==='Enter'||k==='NumpadEnter')$('.modal p').textContent='메뉴 조작 키입니다. 다른 키를 누르세요.'
    return
  }
  const list=targets()
  if(k==='Tab'){let i=list.indexOf(dom.activeElement);focus(list[(i+list.length+(e.shiftKey?-1:1))%list.length]);return}
  if(k.startsWith('Arrow'))return navigate(k.slice(5).toLowerCase())
  if(k==='Enter'||k==='Space'){if(dom.activeElement?.tagName==='BUTTON')dom.activeElement.click();else if(!dom.activeElement)focus(list[0])}
 }
 function poll(){
  if(host.hidden)return
  const a=pads(),p=a.find(o=>o.index===padIndex)||a[0]
  if((p?.index??null)!==padIndex){
    padIndex=p?.index??null;$('.status').textContent=p?'연결됨':'연결 대기';$('.status').classList.toggle('active',!!p);prevButtons=[];padReady=false
  }
  if(p){
    let bs=p.buttons.map(b=>b.pressed||b.value>.6),i=bs.findIndex((v,j)=>v&&!prevButtons[j])
    if(!bs.some(Boolean))padReady=true
    if(i>=0&&(padReady||mode?.bind?.type==='pad')){
     if(mode?.bind?.type==='pad'){if(i<12)record(i);else $('.modal p').textContent='방향키와 스틱은 이동 전용입니다. 다른 버튼을 누르세요.'}
     else if(i===1)dismiss()
     else if(!mode?.bind){
      if(i===0){if(dom.activeElement?.tagName==='BUTTON')dom.activeElement.click();else focus(targets()[0])}
      if(i>=12&&i<=15)navigate(['up','down','left','right'][i-12])
     }
    }
    const [x,y]=p.axes
    if(!mode?.bind&&performance.now()-lastAxis>205&&(Math.abs(x)>.63||Math.abs(y)>.63)){
      navigate(Math.abs(x)>Math.abs(y)?x<0?'left':'right':y<0?'up':'down');lastAxis=performance.now()
    }
    prevButtons=bs
  }
  raf=requestAnimationFrame(poll)
 }
 function open(){
   if(!host.hidden)return
   caller=document.activeElement;host.hidden=false;if(styled)show();draft=copy(saved);fit();render();toast('');padReady=false;poll()
 }
 const blockKeyup=e=>{if(!host.hidden)e.stopImmediatePropagation()}
 window.addEventListener('keyup',blockKeyup,true)
 window.addEventListener('keydown',keydown,true)
 return {open,close,get value(){return copy(saved)},get element(){return host},destroy(){close();observer.disconnect();window.removeEventListener('keyup',blockKeyup,true);window.removeEventListener('keydown',keydown,true);host.remove()}}
}
window.AfterRainSettings=init
})();
