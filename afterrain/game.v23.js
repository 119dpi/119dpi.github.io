'use strict';
// ───────────────────────── 기본 도구 ─────────────────────────
const $=s=>document.querySelector(s),cv=$('canvas'),ctx=cv.getContext('2d'),W=1280,H=720,PI=Math.PI,TAU=PI*2
const {sin,cos,abs,max,min,sqrt,floor,round,sign,random,hypot}=Math,clamp=(n,a,b)=>max(a,min(b,n)),rand=(a,b)=>a+random()*(b-a),near=(a,b,d)=>a+clamp(b-a,-d,d)
const navy='#121e27',cream='#fcf5e6',hot='#e96456',lemon='#ffca85',mint='#98dad1',gold='#ffd25a'
const rose='#ffbdc1',ice='#afe5e6',paper='#fff7ee'
const art=src=>{let im=new Image;im.src=src;return im}
const IMG={friend:art('img/friend.jpg'),year:art('img/year.jpg'),meet:art('img/meet.jpg'),solArt:art('img/sol-art.jpg'),cover:art('img/cast.jpg'),strip:art('img/roof-strip.jpg'),
 sol:art('img/sol.v8.webp'),solk:art('img/solk.v1.webp'),son:art('img/son.webp'),luna:art('img/luna.v2.webp')}
const push=()=>ctx.save(),pop=()=>ctx.restore(),move=(x,y)=>ctx.translate(x,y),scale=(a,b=a)=>ctx.scale(a,b),rot=a=>ctx.rotate(a)
function box(x,y,w,h,c,r=0,line,lw=2){ctx.beginPath();ctx.roundRect(x,y,w,h,r);fill(c,line,lw)}
function fill(c,l,w=2){if(c){ctx.fillStyle=c;ctx.fill()}if(l){ctx.strokeStyle=l;ctx.lineWidth=w;ctx.stroke()}}
function oval(x,y,w,h,c,l,d){ctx.beginPath();ctx.ellipse(x,y,max(0,w),max(0,h),0,0,TAU);fill(c,l,d)}
function poly(a,c,l,w){ctx.beginPath();for(let i=0;i<a.length;i+=2)ctx.lineTo(a[i],a[i+1]);ctx.closePath();fill(c,l,w)}
function path(a,l,w){ctx.beginPath();for(let i=0;i<a.length;i+=2)ctx.lineTo(a[i],a[i+1]);fill(null,l,w)}
function star(x,y,r,c,a=0,k=.28,n=4,l,w){push();move(x,y);rot(a);let p=[];for(let i=0;i<n*2;i++){let b=i*PI/n,u=i%2?r*k:r;p.push(cos(b)*u,sin(b)*u)}poly(p,c,l,w);pop()}
function gradient(x,y,X,Y,...cs){let g=ctx.createLinearGradient(x,y,X,Y);cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c));return g}
function txt(t,x,y,s,c=cream,align='center',line=0,lc=navy,f='Arial'){ctx.font='1000 '+s+'px "'+f+'","Malgun Gothic",sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';if(line){ctx.lineWidth=line;ctx.strokeStyle=lc;ctx.strokeText(t,x,y)}ctx.fillStyle=c;ctx.fillText(t,x,y)}
function prose(t,x,y,s,col=paper,align='left',weight=500,font='Malgun Gothic'){ctx.font=weight+' '+s+'px "'+font+'","Apple SD Gothic Neo",sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=col;ctx.fillText(t,x,y)}
function spaced(t,x,y,s,c,space=4){push();ctx.letterSpacing=space+'px';prose(t,x,y,s,c,'left',700,'Arial');pop()}
function small(t,x,y,col=cream,size=15,align='left'){push();ctx.letterSpacing='2px';txt(t,x,y,size,col,align,0,navy,'Bahnschrift');pop()}

// ───────────────────────── 소리 (데모의 합성음 그대로) ─────────────────────────
let ac,muted=false,beat=0,nextNote=0
function unlock(){if(!ac&&window.AudioContext)ac=new AudioContext();if(ac?.state==='suspended')ac.resume();if(ac&&typeof sfxPreload==='function')sfxPreload()}
function beep(a,b,d=.08,v=.07,type='triangle',delay=0){
 if(!ac||muted)return
 let t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain()
 o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d)
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d+.02)
}
function sound(s){
 if(s==='ok'){[440,659,880].forEach((n,i)=>beep(n,n,.12,.05,'square',i*.052))}
 if(s==='dash')beep(860,87,.16,.04,'sawtooth')
 if(s==='hit'){beep(178,34,.155,.23,'triangle');beep(390,49,.08,.06,'square');beep(1500,180,.044,.04,'sawtooth')}
 if(s==='heavy'){beep(119,29,.22,.26);beep(178,34,.155,.2,'triangle');beep(1500,180,.05,.05,'sawtooth')}
 if(s==='whiff')beep(260,55,.1,.03,'sawtooth')
 if(s==='air')beep(195,575,.15,.1)
 if(s==='land')beep(120,60,.08,.06)
 if(s==='block'){beep(900,700,.05,.06,'square');beep(300,200,.06,.05)}
 if(s==='warn'){beep(300,295,.1,.04,'square');beep(412,412,.1,.04,'square',.14)}
 if(s==='burst')for(let i=0;i<8;i++)beep(168+i*100,52,.32,.08,'sawtooth',i*.05)
 if(s==='hurt'){beep(240,60,.2,.18,'square');beep(90,40,.2,.15)}
 if(s==='fall')beep(90,35,.28,.25)
}
function music(){
 if(!ac||muted)return
 let now=ac.currentTime
 if(nextNote<now-.2)nextNote=now
 if(nextNote>now+.04)return
 let d=max(0,nextNote-now), i=beat++%64,r=[53,55,52,57][floor(i/16)],hz=n=>440*2**((n-69)/12)
 if(i%4===0)beep(134,40,.19,.12,'sine',d)
 if(i%4===2)beep(6500,1500,.038,.013,'square',d)
 if([0,3,6].includes(i%8))beep(hz(r-12),hz(r-12),.24,.06,'triangle',d)
 if(i%2===0||i%8===5){let f=hz(r+[12,19,24,19,26,24,19,14][floor(i/2)%8]);beep(f,f,.19,.019,'square',d)}
 nextNote+=G.stage===2?.111:.124
}
function quiet(){
 if(!ac||muted)return
 let now=ac.currentTime
 if(nextNote>now+.05)return
 if(nextNote<now-.2)nextNote=now
 let n=beat++%16,f=[293.66,440,659.25,0,587.33,440,392,0,261.63,392,493.88,0,440,329.63,293.66,0][n],d=max(0,nextNote-now)
 if(f){beep(f,f,1.5,.052,'sine',d);beep(f*2.002,f*2,1.1,.011,'sine',d)}
 if(n%4===0)beep([146.83,110,130.81,98][n/4],[146.83,110,130.81,98][n/4],2,.04,'triangle',d)
 nextNote+=.42
}
// 스프라이트 메타: [아틀라스x, y, 폭, 높이, 기준x(얼굴), 발y(줄 기준선), 원본 공중 높이]
const META={"sol":{"Q0":[0,0,97,215,56.9,214.4,0],"Q1":[99,0,112,210,66.4,207.6,0],"Q2":[213,0,131,210,91.8,208.2,0],"Q3":[346,0,108,210,54.1,208.9,0],"Q4":[456,0,157,209,61.0,208.9,0],"Q5":[615,0,162,203,62.3,202.1,0],"Q6":[779,0,157,209,61.0,208.9,0],"Q7":[938,0,119,209,71.2,208.2,0],"Q8":[1059,0,184,206,87.7,205.5,0],"Q9":[1245,0,214,205,100.0,204.1,0],"Q10":[1461,0,184,206,87.7,205.5,0],"Q11":[1647,0,145,201,95.9,200.7,0],"Q12":[1794,0,183,205,104.1,204.1,0],"Q13":[0,217,198,208,103.4,206.9,0],"Q14":[200,217,203,195,106.2,194.5,0],"Q15":[405,217,140,201,102.8,200.7,0],"Q16":[547,217,140,206,113.0,204.1,0],"Q17":[689,217,145,210,98.0,207.6,0],"Q18":[836,217,132,212,74.7,209.6,0],"Q19":[970,217,97,213,52.1,211.0,0],"Q20":[1069,217,127,210,43.8,208.2,0],"Q21":[1198,217,116,208,58.9,205.5,0],"Q22":[1316,217,164,193,75.4,191.8,0],"Q23":[1482,217,208,196,104.1,194.5,0],"Q24":[1692,217,173,198,101.4,195.9,0],"Q25":[1867,217,123,201,91.1,199.3,0],"Q26":[0,432,131,206,87.7,204.1,0],"Q27":[133,432,127,210,82.9,207.6,0],"Q28":[262,432,129,210,70.6,208.2,0],"Q29":[393,432,112,187,65.1,185.0,0],"Q30":[507,432,108,150,61.7,149.3,0],"Q31":[617,432,113,179,63.0,177.4,0],"Q32":[732,432,105,190,52.1,189.7,0],"Q33":[839,432,133,167,74.7,167.1,0],"Q34":[974,432,138,155,76.7,154.1,0],"Q35":[1114,432,139,162,78.8,161.7,0],"Q36":[1255,432,134,151,82.9,151.4,0],"Q37":[1391,432,142,147,81.5,146.6,0],"Q38":[1535,432,211,142,95.9,141.8,0],"Q39":[1748,432,125,140,72.6,140.4,0],"Q40":[0,644,190,139,81.5,138.4,0],"Q41":[192,644,219,114,98.0,114.4,0],"Q42":[413,644,223,101,102.8,101.4,0],"Q43":[638,644,169,137,88.4,136.3,0],"Q44":[809,644,117,160,73.3,159.6,0],"Q45":[928,644,140,151,78.8,150.7,0],"Q46":[1070,644,109,163,65.1,161.7,0],"Q47":[1181,644,112,187,65.1,185.0,0],"Q48":[1295,644,114,209,67.1,207.6,0],"Q49":[1411,644,97,215,56.9,214.4,0],"P0":[0,0,105,220,60.0,218,0],"P1":[107,0,140,214,69.0,213,1],"P2":[249,0,172,211,78.0,210,1],"P3":[423,0,133,214,68.0,214,3],"P4":[558,0,131,216,66.0,213,0],"P5":[691,0,134,213,71.0,212,1],"P6":[827,0,179,211,78.0,210,2],"P7":[1008,0,140,215,70.5,212,0],"P8":[1150,0,114,205,72.0,204,1],"P9":[1266,0,134,217,72.0,215,1],"P10":[1402,0,140,234,76.0,231,0],"P11":[1544,0,121,208,69.0,206,1],"K1":[1667,0,116,218,63.0,218,3],"K2":[1785,0,125,216,66.0,217,4],"K3":[0,236,179,216,69.0,218,4],"K4":[181,236,192,215,68.0,214,2],"K5":[375,236,191,219,67.0,216,0],"K6":[568,236,132,217,64.0,216,2],"K7":[702,236,123,217,65.0,216,1],"K8":[827,236,115,186,77.0,184,0],"K9":[944,236,127,189,67.0,220,34],"K10":[1073,236,194,164,72.0,210,48],"K11":[1269,236,152,184,77.0,182,1],"R0":[1423,236,145,220,68.0,218,1],"R1":[1570,236,111,220,68.0,218,0],"R2":[1683,236,133,220,78.0,217,0],"R3":[1818,236,155,220,79.0,218,0],"R4":[0,458,179,211,90.0,212,4],"R5":[181,458,142,203,89.0,203,3],"R6":[325,458,150,218,83.0,215,0],"R7":[477,458,227,179,125.0,212,36],"R8":[706,458,168,211,87.0,208,0],"R9":[876,458,144,205,89.0,203,0],"R10":[1022,458,152,214,83.0,211,0],"R11":[1176,458,233,177,122.0,211,37],"Q11":[1411,458,181,217,89.0,215,1],"O1":[1594,458,138,209,68.0,212,6],"O3":[1734,458,125,214,74.0,216,5],"O7":[1861,458,117,228,64.0,225,0],"O9":[0,688,208,147,79.0,219,75],"O10":[210,688,176,207,59.0,212,8],"O11":[388,688,89,225,54.0,222,0],"W0":[0,915,141,219,74.5,217,0],"W1":[143,915,108,217,61.0,214,0],"W2":[253,915,102,216,60.0,215,0],"W3":[357,915,100,220,60.0,218,0],"W4":[459,915,97,222,59.0,221,0],"W5":[558,915,99,226,61.0,224,0],"W6":[659,915,100,225,59.0,222,0],"W7":[761,915,131,222,62.0,220,0],"W8":[894,915,135,217,70.0,215,0],"W9":[1031,915,103,215,61.0,213,0],"W10":[1136,915,97,215,59.0,214,0],"W11":[1235,915,95,219,58.0,217,0],"W12":[1332,915,98,223,58.0,220,0],"W13":[1432,915,99,225,60.0,223,0],"W14":[1533,915,125,224,59.0,222,0],"W15":[1660,915,137,221,66.0,219,0],"U0":[0,1143,205,189,128.0,214,0],"U1":[207,1143,141,207,92.0,210,0],"U2":[350,1143,106,207,75.0,203,0],"U3":[458,1143,110,205,79.0,201,0],"U4":[570,1143,110,205,78.0,201,0],"U5":[682,1143,138,209,105.0,205,0],"U6":[822,1143,149,210,115.0,209,0],"U7":[973,1143,184,201,130.0,213,0],"U8":[1159,1143,185,202,120.0,214,0],"U9":[1346,1143,124,210,88.0,211,0],"U10":[1472,1143,117,207,86.0,203,0],"U11":[1591,1143,109,205,78.0,201,0],"U12":[1702,1143,110,205,78.0,201,0],"U13":[1814,1143,132,209,101.0,205,0],"U14":[0,1355,157,209,121.0,209,0],"U15":[159,1355,186,196,129.0,213,0],"D0":[0,1566,113,221,70.0,218,0],"D1":[115,1566,130,201,96.0,199,0],"D2":[247,1566,161,174,131.0,172,0],"D3":[410,1566,187,196,154.0,193,0],"D4":[599,1566,226,173,192.0,182,0],"D5":[827,1566,258,144,226.0,173,0],"D6":[1087,1566,194,178,131.0,180,0],"D7":[1283,1566,220,180,143.0,177,0],"D8":[1505,1566,164,171,125.0,170,0],"D9":[1671,1566,150,191,112.0,190,0],"D10":[1823,1566,132,207,91.0,206,0],"D11":[0,1789,115,221,73.0,218,0],"B0":[0,2012,164,220,125.0,218,0],"B1":[166,2012,152,222,107.0,220,0],"B2":[320,2012,226,208,105.0,205,0],"B3":[548,2012,239,192,109.0,189,0],"B4":[789,2012,255,182,112.0,179,0],"B5":[1046,2012,261,176,112.0,173,0],"B6":[1309,2012,249,178,117.0,177,0],"B7":[1560,2012,228,186,112.0,184,0],"B8":[1790,2012,199,194,107.0,191,0],"B9":[0,2236,174,215,97.0,215,0],"B10":[176,2236,153,218,86.0,217,0],"B11":[331,2236,138,227,81.0,224,0],"J0":[0,2465,105,219,60.0,217,0],"J1":[107,2465,108,219,63.0,217,0],"J2":[217,2465,119,219,66.0,217,0],"J3":[338,2465,145,219,70.0,217,0],"J4":[485,2465,157,219,72.0,217,0],"J5":[644,2465,130,219,71.0,217,0],"J6":[776,2465,112,219,66.0,217,0],"J7":[890,2465,105,219,59.0,217,0],"H0":[0,2686,108,220,65.0,217,0],"H1":[110,2686,106,216,63.0,214,0],"H2":[218,2686,115,214,67.0,213,0],"H3":[335,2686,122,214,69.0,213,0],"H4":[459,2686,120,214,72.0,211,0],"H5":[581,2686,122,214,70.0,211,0],"H6":[705,2686,123,214,71.0,211,0],"H7":[830,2686,116,214,68.0,212,0],"H8":[948,2686,119,214,70.0,212,0],"H9":[1069,2686,118,214,70.0,212,0],"H10":[1189,2686,130,214,77.0,212,0],"H11":[1321,2686,134,214,82.0,212,0],"H12":[1457,2686,131,215,84.0,213,0],"H13":[1590,2686,125,217,72.0,214,0],"H14":[1717,2686,114,218,67.0,216,0],"H15":[1833,2686,110,219,66.0,216,0],"X0":[0,2908,103,221,61.0,218,0],"X1":[105,2908,106,216,62.0,214,0],"X2":[213,2908,109,219,62.0,216,0],"X3":[324,2908,114,219,63.0,217,0],"X4":[440,2908,158,221,67.0,218,0],"X5":[600,2908,170,223,64.0,220,0],"X6":[772,2908,174,222,69.0,219,0],"X7":[948,2908,176,220,67.0,217,0],"X8":[1126,2908,140,221,63.0,218,0],"X9":[1268,2908,131,220,60.0,217,0],"X10":[1401,2908,114,219,60.0,216,0],"X11":[1517,2908,110,219,60.5,216,0],"M0":[0,3133,111,221,64.0,218,0],"M1":[113,3133,119,215,70.0,212,0],"M2":[234,3133,139,216,75.0,214,0],"M3":[375,3133,144,216,77.0,213,0],"M4":[521,3133,208,215,74.0,212,0],"M5":[731,3133,228,213,71.0,211,0],"M6":[961,3133,241,209,69.0,206,0],"M7":[1204,3133,213,212,65.0,211,0],"M8":[1419,3133,149,214,65.5,213,0],"M9":[1570,3133,152,215,68.0,213,0],"M10":[1724,3133,137,216,71.0,214,0],"M11":[1863,3133,123,216,68.0,214,0],"S0":[0,3356,118,219,69.0,216,0],"S1":[120,3356,105,220,67.0,217,0],"S2":[227,3356,136,219,53.0,216,0],"S3":[365,3356,126,217,57.0,214,0],"S4":[493,3356,183,215,42.0,213,0],"S5":[678,3356,232,220,57.5,217,0],"S6":[912,3356,194,219,63.0,216,0],"S7":[1108,3356,139,221,69.0,218,0],"S8":[1249,3356,143,219,77.0,217,0],"S9":[1394,3356,136,219,81.0,218,0],"S10":[1532,3356,139,221,83.0,218,0],"S11":[1673,3356,120,221,71.5,218,0],"A0":[0,3579,110,221,65.0,218,0],"A1":[112,3579,110,211,70.0,208,0],"A2":[224,3579,121,216,71.0,215,0],"A3":[347,3579,115,218,63.0,215,0],"A4":[464,3579,161,214,66.0,212,0],"A5":[627,3579,116,226,61.0,224,0],"A6":[745,3579,140,213,67.0,211,0],"A7":[887,3579,164,213,73.0,210,0],"A8":[1053,3579,164,211,68.0,209,0],"A9":[1219,3579,148,208,69.0,206,0],"A10":[1369,3579,137,209,68.0,206,0],"A11":[1508,3579,112,218,64.0,215,0],"F0":[0,3807,120,162,91.0,161,0],"F1":[122,3807,125,191,89.0,192,0],"F2":[249,3807,116,203,81.0,200,0],"F3":[367,3807,130,216,89.0,213,0],"F4":[499,3807,142,195,83.0,192,0],"F5":[643,3807,171,177,82.0,191,0],"F6":[816,3807,171,173,78.0,200,0],"F7":[989,3807,156,187,52.0,214,0],"F8":[1147,3807,163,201,50.0,213,0],"F9":[1312,3807,177,192,51.0,207,0],"F10":[1491,3807,183,184,56.0,197,0],"F11":[1676,3807,157,184,84.0,181,0],"F12":[1835,3807,151,163,89.0,161,0],"F13":[0,4025,120,174,88.0,173,0],"F14":[122,4025,123,198,82.0,195,0],"F15":[247,4025,126,221,74.0,218,0]},"son":{"N0":[0,0,174,231,98.0,229,0],"N1":[176,0,126,226,95.0,225,1],"N2":[304,0,136,231,105.0,229,1],"N3":[442,0,150,231,119.0,229,1],"N4":[594,0,229,219,151.0,223,7],"N5":[825,0,154,218,128.0,216,1],"N6":[981,0,141,225,111.0,223,0],"N7":[1124,0,223,218,161.5,221,5],"N8":[1349,0,184,229,87.0,227,0],"N9":[1535,0,187,225,118.0,222,0],"N10":[1724,0,222,221,136.0,219,0],"N11":[0,233,186,229,109.0,227,0],"O0":[188,233,161,229,91.0,229,2],"O1":[351,233,130,181,94.0,180,2],"O2":[483,233,209,228,148.0,228,3],"O3":[694,233,168,231,131.0,229,0],"O6":[864,233,200,231,68.0,228,0],"O7":[1066,233,125,232,89.0,230,1],"O8":[1193,233,132,172,106.0,223,54],"O9":[1327,233,236,189,111.0,219,33],"O10":[1565,233,163,221,52.0,219,1],"O11":[1730,233,116,233,67.0,230,0]},"luna":{"N0":[0,0,168,235,106.0,232,0],"N1":[170,0,125,220,102.0,217,0],"N2":[297,0,129,235,104.0,232,0],"N3":[428,0,148,229,120.0,227,0],"N4":[578,0,232,215,155.0,229,17],"N5":[812,0,148,216,131.0,215,2],"N6":[962,0,135,231,110.0,229,0],"N7":[1099,0,223,222,164.0,225,5],"N8":[1324,0,168,231,94.0,229,0],"N9":[1494,0,182,231,112.0,229,0],"N10":[1678,0,205,226,131.0,224,1],"N11":[0,237,170,232,108.5,230,1],"O0":[172,237,155,231,93.0,229,1],"O1":[329,237,136,183,104.0,181,1],"O2":[467,237,206,227,153.0,226,1],"O3":[675,237,152,233,118.0,230,0],"O6":[829,237,205,233,77.0,232,1],"O7":[1036,237,127,234,95.0,231,0],"O8":[1165,237,135,179,111.0,228,52],"O9":[1302,237,237,192,120.0,221,32],"O10":[1541,237,168,222,65.0,221,2],"O11":[1711,237,118,235,77.0,233,0],"L0":[0,474,169,242,84.5,231,0],"L1":[171,474,170,238,84.5,227,0],"L2":[343,474,168,234,87.0,223,0],"L3":[513,474,202,231,122.0,220,0],"L4":[717,474,175,202,83.5,192,0],"L5":[894,474,186,239,103.0,229,0],"L6":[1082,474,209,223,132.0,213,0],"L7":[1293,474,217,212,107.5,202,0],"L8":[1512,474,239,206,124.0,195,0],"L9":[1753,474,248,135,118.5,134,0],"L10":[0,718,161,195,80.0,184,0],"L11":[163,718,157,236,78.5,225,0],"L12":[322,718,230,111,114.5,100,0],"L13":[554,718,250,102,125.0,92,0],"L14":[806,718,235,169,125.5,158,0],"L15":[1043,718,158,187,70.0,176,0]}}
// 공격 프레임의 주먹/발끝 위치 (아틀라스 조각 안 좌표) — 휘두르는 궤적이 실제 그림을 따라가게
const TIP={"p":{"J0":[96,55],"J1":[99,51],"J2":[114,48],"J3":[140,44],"J4":[152,43],"J5":[125,46],"J6":[102,50],"J7":[95,53],"H0":[98,55],"H1":[95,50],"H2":[104,54],"H3":[116,50],"H4":[114,47],"H5":[116,49],"H6":[106,47],"H7":[101,47],"H8":[101,47],"H9":[100,47],"H10":[124,42],"H11":[128,44],"H12":[122,51],"H13":[103,48],"H14":[97,49],"H15":[98,48]},"k":{"Q0":[95,57],"Q1":[110,200],"Q2":[130,92],"Q3":[107,86],"Q4":[156,165],"Q5":[161,176],"Q6":[156,165],"Q7":[118,84],"Q8":[181,86],"Q9":[212,66],"Q10":[181,86],"Q11":[144,58],"Q12":[181,32],"Q13":[197,11],"Q14":[202,9],"Q15":[139,40],"Q16":[139,61],"Q17":[144,104],"Q18":[130,203],"Q19":[96,205],"Q20":[125,49],"Q21":[115,57],"Q22":[163,94],"Q23":[207,5],"Q24":[171,23],"Q25":[121,34],"Q26":[130,107],"Q27":[125,165],"Q28":[127,202],"Q29":[110,116],"Q30":[106,24],"Q31":[112,108],"Q32":[104,85],"Q33":[132,74],"Q34":[137,63],"Q35":[138,71],"Q36":[133,65],"Q37":[141,63],"Q38":[210,43],"Q39":[124,77],"Q40":[189,65],"Q41":[218,54],"Q42":[221,49],"Q43":[168,99],"Q44":[116,94],"Q45":[138,139],"Q46":[108,63],"Q47":[110,116],"Q48":[112,198],"Q49":[95,57],"X0":[96,207],"X1":[100,137],"X2":[102,99],"X3":[107,76],"X4":[151,123],"X5":[163,39],"X6":[168,13],"X7":[170,12],"X8":[134,54],"X9":[124,77],"X10":[108,122],"X11":[104,206],"M0":[105,207],"M1":[113,200],"M2":[133,94],"M3":[138,79],"M4":[202,99],"M5":[222,77],"M6":[235,72],"M7":[207,78],"M8":[143,65],"M9":[145,106],"M10":[131,203],"M11":[117,202],"S0":[112,207],"S1":[99,133],"S2":[130,53],"S3":[120,60],"S4":[177,104],"S5":[225,10],"S6":[187,28],"S7":[133,39],"S8":[137,113],"S9":[129,168],"S10":[132,208],"S11":[113,208],"A0":[103,209],"A1":[104,178],"A2":[115,92],"A3":[109,69],"A4":[63,5],"A5":[93,5],"A6":[65,5],"A7":[158,52],"A8":[158,81],"A9":[142,167],"A10":[131,198],"A11":[106,207],"F0":[113,41],"F1":[118,113],"F2":[110,91],"F3":[123,79],"F4":[136,80],"F5":[165,62],"F6":[165,38],"F7":[149,24],"F8":[156,38],"F9":[171,72],"F10":[177,104],"F11":[150,169],"F12":[144,146],"F13":[114,67],"F14":[116,122],"F15":[119,205]},"r":{"X0":[96,207],"X1":[100,137],"X2":[102,99],"X3":[107,76],"X4":[151,123],"X5":[163,39],"X6":[168,13],"X7":[170,12],"X8":[134,54],"X9":[124,77],"X10":[108,122],"X11":[104,206],"M0":[105,207],"M1":[113,200],"M2":[133,94],"M3":[138,79],"M4":[202,99],"M5":[222,77],"M6":[235,72],"M7":[207,78],"M8":[143,65],"M9":[145,106],"M10":[131,203],"M11":[117,202],"S0":[112,207],"S1":[99,133],"S2":[130,53],"S3":[120,60],"S4":[177,104],"S5":[225,10],"S6":[187,28],"S7":[133,39],"S8":[137,113],"S9":[129,168],"S10":[132,208],"S11":[113,208],"A0":[103,209],"A1":[104,178],"A2":[115,92],"A3":[109,69],"A4":[63,5],"A5":[93,5],"A6":[65,5],"A7":[158,52],"A8":[158,81],"A9":[142,167],"A10":[131,198],"A11":[106,207],"F0":[113,41],"F1":[118,113],"F2":[110,91],"F3":[123,79],"F4":[136,80],"F5":[165,62],"F6":[165,38],"F7":[149,24],"F8":[156,38],"F9":[171,72],"F10":[177,104],"F11":[150,169],"F12":[144,146],"F13":[114,67],"F14":[116,122],"F15":[119,205]}}
// ───────────────────────── 편집 가능한 데이터 (T 키로 게임 안에서 고칠 수 있음) ─────────────────────────
// 단위: 시간 = 틱(1/60초), 거리 = 화면 픽셀. 히트박스 box = [앞쪽 x 시작, x 끝, 발에서 위로 y 시작, y 끝] (얼굴 기준선이 0)
const DATA_DEFAULT={
TUNE:{
 walkX:3.8,walkZ:2.7,runX:8.4,dashX:12.5,dashT:16,dashInv:8,backX:12,backT:13,backInv:11,sideZ:9,sideT:12,sideInv:10,
 dodgeCd:14,jumpV:14.2,grav:.86,jumpX:4.2,runJumpX:8.5,buffer:16,chainT:24,counterWin:13,assistZ:7,
 hurtBox:[-30,30,0,200],zr:22,depth:[0,215],playerHp:120,spinCost:7,spPerHit:4,spPerfect:25,
 hitstop:{light:5,heavy:10,finish:14},maxAttackers:2,maxOnScreen:4,slowPerfect:42
},
MOVES:{
 jab:  {f:'p',seq:[['J1',2],['J2',2],['J3',2],['J4',11],['J5',3],['J6',3],['J7',3]],hit:[5,11],box:[8,122,140,200],dmg:6,stun:42,kb:1.5,chain:17,next:'jab2',style:1,sw:['line',172,22,135],nm:'JAB'},
 jab2: {f:'p',seq:[['J2',2],['J3',2],['J4',11],['J5',3],['J6',3],['J7',3]],hit:[3,9],box:[8,122,140,200],dmg:6,stun:39,kb:1.5,chain:15,next:'jab3',style:1,sw:['line',176,22,135],nm:'JAB'},
 jab3: {f:'p',seq:[['J2',2],['J3',2],['J4',12],['J5',3],['J6',3],['J7',3]],hit:[3,9],box:[8,128,140,200],dmg:7,stun:42,kb:2,chain:16,next:'lhook',style:1.1,sw:['line',172,22,142],nm:'JAB'},
 lhook:{f:'p',seq:[['H2',2],['H3',3],['H4',13],['H5',4],['H6',4],['H7',4]],hit:[4,10],box:[0,118,120,205],dmg:10,stun:45,kb:2.5,chain:18,next:'rhook',step:2,style:1.3,big:1,sw:['hook',168,45,70],nm:'LEFT HOOK'},
 rhook:{f:'p',seq:[['H8',2],['H9',3],['H10',3],['H11',14],['H12',4],['H13',4],['H14',4],['H15',4]],hit:[7,13],box:[0,124,130,210],dmg:15,late:{lv:5,lx:10},stun:60,chain:22,step:3,style:1.8,big:2,sw:['hook',176,50,78],nm:'RIGHT HOOK'},
 upper:{seq:[['P8',2],['P9',3],['P10',12],['P11',10]],hit:[4,10],box:[-8,62,118,242],dmg:12,knock:'launch',lv:11.5,lx:1.6,jc:true,style:1.6,nm:'UPPERCUT'},
 k1: {"f":"k","seq":[["Q1",3],["Q2",3],["Q3",4],["Q4",2],["Q5",5],["Q6",2]],"pos":[[0.0,0.0],[3.7,0.0],[8.2,0.0],[11.9,0.0],[13.5,0.0],[13.5,0.0],[-1.6,0.0],[-1.6,0.0],[-1.6,0.0],[-1.6,0.0],[-1.6,0.0],[-1.6,0.0],[-1.6,0.0],[-1.6,0.0],[-1.6,0.0],[-1.6,0.0],[-1.6,0.0],[-1.6,0.0],[-1.6,0.0]],"hit":[12,15],"box":[20,130,-21,89],"dmg":6,"stun":40,"kb":1.5,"style":1,"chain":18,"sw":1,"nm":"LOW KICK","next":"k2"},
 k2: {"f":"k","seq":[["Q7",4],["Q8",3],["Q9",5],["Q10",2]],"pos":[[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0]],"hit":[7,10],"box":[35,145,81,191],"dmg":7,"stun":42,"kb":2.5,"style":1.1,"chain":13,"sw":1,"nm":"SIDE KICK","next":"k3"},
 k3: {"f":"k","seq":[["Q11",4],["Q12",3],["Q13",4],["Q14",5],["Q15",3]],"pos":[[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0],[0.0,0.0]],"hit":[7,10],"box":[18,128,135,245],"dmg":8,"stun":46,"kb":3,"style":1.3,"big":1,"chain":18,"sw":1,"nm":"HIGH KICK","next":"k4"},
 k4: {"f":"k","seq":[["Q16",2],["Q17",2],["Q18",2],["Q19",3],["Q20",3],["Q21",3],["Q22",3],["Q23",8],["Q24",2],["Q25",2],["Q26",2],["Q27",3],["Q28",3]],"pos":[[0.0,0.0],[1.1,0.0],[3.9,0.0],[7.5,0.0],[11.2,0.0],[14.0,0.0],[15.1,0.0],[16.6,0.0],[20.4,0.0],[25.3,0.0],[30.3,0.0],[34.1,0.0],[35.6,0.0],[36.6,0.0],[39.2,0.0],[42.5,0.0],[45.8,0.0],[48.3,0.0],[49.3,0.0],[49.3,0.0],[49.3,0.0],[49.3,0.0],[49.3,0.0],[49.3,0.0],[49.3,0.0],[49.3,0.0],[49.3,0.0],[49.3,0.0],[50.5,0.0],[53.6,0.0],[58.2,0.0],[63.6,0.0],[69.3,0.0],[74.7,0.0],[79.3,0.0],[82.4,0.0],[83.6,0.0],[84.1,0.0]],"hit":[18,21],"box":[26,136,125,235],"dmg":12,"stun":60,"kb":16,"style":1.6,"big":1,"chain":37,"sw":1,"nm":"SPIN KICK","next":"k5"},
 k5: {"f":"k","seq":[["Q29",3],["Q30",4],["Q31",3],["Q32",4],["Q33",5],["Q34",8]],"pos":[[0.0,0.0],[2.1,0.0],[4.5,0.0],[6.9,0.0],[8.9,0.0],[10.4,0.0],[11.0,0.0],[14.4,0.0],[17.8,0.0],[21.2,0.0],[24.7,0.0],[28.1,0.0],[31.5,0.0],[34.9,6.9],[38.4,13.9],[51.4,20.8],[61.6,27.8],[68.8,34.7],[73.2,41.7],[74.7,48.6],[74.7,48.6],[74.7,48.6],[74.7,48.6],[74.7,48.6],[74.7,48.6],[74.7,48.6],[78.5,56.9]],"hit":[19,22],"box":[-13,97,35,145],"dmg":9,"knock":"launch","lv":13,"lx":3.5,"style":1.8,"big":1,"chain":26,"sw":1,"nm":"FLYING KNEE","next":"k6"},
 k6: {"f":"k","seq":[["Q35",4],["Q36",5],["Q37",4],["Q38",8]],"pos":[[0.0,64.7],[3.8,71.8],[7.7,78.4],[11.5,84.4],[15.3,89.9],[19.2,94.7],[23.0,99.0],[26.9,102.8],[30.7,105.9],[34.5,108.4],[38.4,110.4],[42.2,111.9],[46.0,112.8],[49.9,113.0],[49.9,113.0],[49.9,113.0],[49.9,113.0],[49.9,113.0],[49.9,113.0],[49.9,113.0],[50.7,113.0]],"hit":[13,16],"box":[35,145,40,150],"dmg":13,"stun":40,"kb":3,"jv":6.5,"jx":3,"style":2,"big":1,"chain":20,"sw":1,"nm":"AIR SPIN","next":"k7"},
 k7: {"f":"k","seq":[["Q39",7],["Q40",2],["Q41",6],["Q42",9],["Q43",5],["Q44",6],["Q45",7],["Q46",6],["Q47",4],["Q48",4]],"pos":[[0.0,112.9],[2.8,112.8],[5.8,112.6],[8.6,112.5],[10.7,112.4],[11.5,112.3],[18.2,114.4],[24.9,118.8],[31.6,123.3],[38.2,125.4],[39.9,125.6],[41.2,126.2],[42.4,127.1],[43.2,127.9],[43.9,128.5],[44.3,128.8],[44.4,128.8],[44.4,128.8],[44.4,128.8],[44.4,128.8],[44.4,128.8],[44.4,128.8],[44.4,128.8],[44.4,127.6],[57.1,124.1],[68.7,118.1],[79.3,109.7],[89.0,99.1],[97.6,86.0],[105.2,70.6],[111.8,58.8],[117.3,47.1],[121.9,35.3],[125.4,23.5],[128.0,11.8],[129.5,0.0],[130.0,0.0],[130.3,0.0],[131.0,0.0],[132.0,0.0],[133.4,0.0],[135.0,0.0],[136.8,0.0],[138.6,0.0],[140.6,0.0],[142.4,0.0],[144.2,0.0],[145.8,0.0],[147.2,0.0],[148.2,0.0],[148.9,0.0],[149.2,0.0],[149.2,0.0],[149.2,0.0],[149.2,0.0],[149.2,0.0]],"hit":[9,12],"box":[44,154,3,113],"dmg":19,"knock":"blast","lv":3,"lx":15,"fin":1,"style":2.4,"big":2,"chain":55,"sw":1,"nm":"AIR FINISH"},
 axe:  {f:'k',seq:[['A1',2],['A2',2],['A3',3],['A4',3],['A5',22],['A6',4],['A7',3],['A8',3],['A9',10],['A10',3],['A11',3]],hit:[36,51],box:[20,150,0,215],dmg:14,stun:30,knock:'down',lv:4,lx:3,style:1.8,big:1,sw:1,nm:'AXE KICK'},
 // 쇼케이스 루트 (라이트 훅 → X): 옆차기로 밀고 → 대시 회오리 → 점프 무릎·날아차기로 띄우고 → 공중 내려찍기
 sk:   {f:'r',seq:[['M2',2],['M3',2],['M4',3],['M5',3],['M6',16],['M7',3],['M8',3],['M9',3],['M10',3],['M11',3]],hit:[12,18],box:[15,160,95,165],dmg:10,stun:70,kb:9,chain:29,next:'dspin',style:1.6,big:1,sw:1,nm:'SIDE KICK'},
 dspin:{f:'r',dash:{t:10,v:16,stop:105},seq:[['D3',5],['D4',5],['S3',2],['S4',3],['S5',3],['S6',16],['S7',4],['S8',4],['S9',3],['S10',3],['S11',3]],hit:[17,25],box:[10,165,90,225],dmg:12,stun:70,kb:2,chain:34,next:'launch',style:1.8,big:2,sw:1,nm:'SPIN KICK'},
 launch:{f:'r',seq:[['F13',3],['F0',3],['F1',3],['F2',3],['F3',10],['F4',3],['F5',3],['F6',3],['F7',14],['F8',3],['F9',3],['F10',4],['F11',4],['F12',8],['F13',3],['F14',3],['F15',3]],
  ykeys:[[0,0],[3,0],[12,90],[22,150],[31,185],[45,175],[52,140],[59,0]],hit:[11,19],box:[0,110,30,170],dmg:10,knock:'launch',lv:14,lx:1.2,
  hit2:[30,42],h2:{box:[10,160,40,200],dmg:12,knock:'launch',lv:8,lx:1.5},chain:36,chainEnd:52,next:'aaxe',style:2.2,big:2,sw:1,nm:'LAUNCH'},
 aaxe: {f:'r',seq:[['A2',2],['A3',2],['A4',3],['A5',16],['A6',3],['A7',3],['A8',2],['A9',12],['A10',3],['A11',3]],ykeys:[[0,1],[10,1.15],[26,1.15],[31,.2],[33,0]],yrel:1,
  hit:[26,34],box:[0,160,-80,230],dmg:16,knock:'slam',style:2.6,big:2,sw:1,nm:'AXE KICK'},
 dpunch:{seq:[['P5',2],['P6',12],['P7',10]],hit:[2,13],box:[6,94,126,188],dmg:13,knock:'blast',lv:4.5,lx:11,glide:[0,13,10.5],style:2.4,nm:'DASH PUNCH'},
 rush: {seq:[['P6',12],['P7',12]],hit:[0,6],box:[-10,100,120,192],dmg:20,knock:'blast',lv:6,lx:14,style:3,nm:'RUSH'},
 dkick:{air:true,seq:[['K10',99]],box:[10,124,10,96],dmg:14,knock:'down',lv:6,lx:9,style:2.2,nm:'DASH KICK'},
 akick:{air:true,seq:[['K10',99]],box:[8,122,8,96],dmg:12,knock:'down',lv:5,lx:6,style:1.8,nm:'AIR KICK'},
 aknee:{air:true,seq:[['O3',14]],hit:[2,9],box:[-6,62,56,140],dmg:7,knock:'pop',lv:7,lx:1.5,style:1.4,nm:'AIR KNEE'},
 spin: {seq:[['S2',2],['S3',2],['S4',3],['S5',4],['S6',10],['S7',3],['S8',3],['S10',2],['S11',2]],hit:[10,23],box:[-130,160,60,225],dmg:10,knock:'down',lv:7,lx:7,inv:20,style:1,nm:'TORNADO'},
 super:{seq:[['J4',4],['H4',4],['H10',4],['M6',4],['J4',4],['H11',4],['X6',5],['O7',22]],hit:[0,44],box:[-30,330,0,260],dmg:9,knock:'pop',lv:3,lx:1,inv:60,style:2,nm:'SUPER'}
},
EMOVES:{
 jab:  {wind:[['N8',6],['N9',16]],act:[['N10',5]],rec:[['N11',16]],box:[10,90,128,186],dmg:7,stun:16,kb:3,nm:'JAB'},
 jab2: {wind:[['N9',14]],act:[['N10',4]],rec:[['N11',5]],box:[10,90,128,186],dmg:6,stun:14,kb:2,then:'jab',nm:'JAB'},
 wake: {wind:[['O3',5]],act:[['O6',8]],rec:[['O0',18]],box:[-20,140,60,200],dmg:10,knock:'down',lv:6,lx:7,heavy:true},
 kick: {wind:[['O3',18]],act:[['O6',7]],rec:[['O0',16]],box:[18,134,110,196],dmg:12,knock:'down',lv:6,lx:6,heavy:true},
 slide:{wind:[['O1',20]],act:[['O9',16]],rec:[['O1',12]],box:[8,126,0,72],dmg:10,knock:'down',lv:5,lx:4,lunge:10.5},
 upper:{wind:[['O1',10]],act:[['O7',8]],rec:[['O0',14]],box:[-8,62,118,262],dmg:12,knock:'launch',lv:10,lx:3,aa:true,nm:'UPPERCUT'},
 rush: {wind:[['N8',16]],act:[['O2',13]],rec:[['N11',14]],box:[0,96,108,196],dmg:13,knock:'down',lv:5,lx:7,lunge:12.5,heavy:true,nm:'RUSH'}
},
ANIMS:{
 sol:{idle:[['J0',99]],walk:[['W0',4],['W1',4],['W2',4],['W3',4],['W4',4],['W5',4],['W6',4],['W7',4],['W8',4],['W9',4],['W10',4],['W11',4],['W12',4],['W13',4],['W14',4],['W15',4]],run:[['U0',3],['U1',3],['U2',3],['U3',3],['U4',3],['U5',3],['U6',3],['U7',3],['U8',3],['U9',3],['U10',3],['U11',3],['U12',3],['U13',3],['U14',3],['U15',3]],
  brake:[['B0',2],['B1',2],['B2',2],['B3',3],['B4',3],['B5',3],['B6',3],['B7',3],['B8',3],['B9',3],['B10',3],['B11',2]],dstop:[['D6',3],['D7',3],['D8',3],['D9',3],['D10',3],['D11',3]],pre:[['K8',99]],jump:[['K9',99]],land:[['K11',99]],hurt:[['O10',99]],fall:[['O10',99]],down:[['O10',99]],getup:[['K8',99]],
  dash:[['D0',1],['D1',2],['D2',2],['D3',3],['D4',3],['D5',99]],back:[['O1',99]],side:[['R2',99]],win:[['O11',99]],guard:[['J0',99]]},
 enemy:{idle:[['N8',99]],walk:[['N0',8],['N1',8],['N2',8],['N3',8]],run:[['N4',5],['N5',5],['N6',5],['N7',5]],hurt:[['O10',99]],fall:[['O10',99]],
  down:[['O10',99]],getup:[['O1',99]],guard:[['N8',99]],win:[['O11',99]],taunt:[['O11',99]]},
 // 남색 머리 초승달 핀 (루나 + 날쌘 패거리) 전용 맞기/다운/기상. 없는 이름은 enemy 것을 쓴다
 luna:{idle:[['L0',99]],guard:[['L1',99]],guardHit:[['L2',99]],hurtHi:[['L3',99]],hurtLo:[['L4',99]],stagger:[['L5',8],['L6',99]],
  fallUp:[['L7',99]],fallTop:[['L8',99]],fallDown:[['L9',99]],juggle:[['L10',99]],bounce:[['L11',99]],down:[['L13',26],['L12',99]],dead:[['L13',99]],getup:[['L14',10],['L15',99]]}
},
// 프레임별 위치 보정: dx = 좌우 이동(앞쪽 +), dy = 위아래(위 +), air = 1이면 원본 시트의 공중 높이를 무시하고 발끝을 바닥에 맞춤
FIX:{
 sol:{F0:{air:1},F1:{air:1},F2:{air:1},F3:{air:1},F4:{air:1},F5:{air:1},F6:{air:1},F7:{air:1},F8:{air:1},F9:{air:1},F10:{air:1},F11:{air:1},K9:{air:1},K10:{air:1},O3:{air:1},R7:{air:1,dy:8},R11:{air:1,dy:8},O10:{dx:-6}},
 son:{O8:{air:1},O9:{air:1},O6:{dx:22},O10:{dx:-4}},
 luna:{O8:{air:1},O9:{air:1},O6:{dx:18},O10:{dx:-4}}
}
}
let DATA=JSON.parse(JSON.stringify(DATA_DEFAULT))
// 저장된 편집값은 같은 데이터 버전일 때만 쓴다. 새 동작이 들어가 버전이 바뀌면 예전 저장값은 무시한다
const DATA_VERSION=18
try{localStorage.removeItem('afterrain-belt-data-v1');let s=localStorage.getItem('afterrain-belt-data');if(s){let o=JSON.parse(s);if(o.v===DATA_VERSION)for(let k in o.data)if(DATA[k])DATA[k]=o.data[k]}}catch{}
let TUNE=DATA.TUNE,MOVES=DATA.MOVES,EMOVES=DATA.EMOVES,ANIMS=DATA.ANIMS,FIX=DATA.FIX
function rebindData(){TUNE=DATA.TUNE;MOVES=DATA.MOVES;EMOVES=DATA.EMOVES;ANIMS=DATA.ANIMS;FIX=DATA.FIX}

// 적 종류. 패거리 두 종은 소네트·루나 시트를 색만 바꾼 임시 대역
const ETYPES={
 grunt: {sheet:'g1',meta:'son',name:'옥상 패거리',hp:50,walk:2.3,run:5.2,moves:['jab','jab','jab2'],wind:1,score:300},
 runner:{sheet:'g2',meta:'luna',name:'날쌘 패거리',hp:40,walk:3,run:6,moves:['jab','slide','slide'],wind:.9,score:350},
 sonnet:{sheet:'son',meta:'son',name:'소네트',hp:330,walk:2.8,run:6,moves:['jab2','kick','slide','jab2'],boss:true,wind:.85,score:3000,armor:true},
 luna:  {sheet:'luna',meta:'luna',name:'루나',hp:370,walk:3.2,run:6.6,moves:['rush','kick','jab2','rush'],boss:true,wind:.8,score:3500,guard:true}
}
// 구역: L = 구역 길이, waves.at = 화면이 멈추는 카메라 위치. spawns = [종류, 등장 방향, 깊이, 대기 틱 또는 'half'(보스 체력 절반)]
const STAGES=[
 {name:'옥상 입구',bg:{x:0,flip:false,tint:'#2a1c4a22'},L:3300,waves:[
   {at:240,spawns:[['grunt','R',70,0],['grunt','R',160,40]]},
   {at:1120,spawns:[['grunt','R',40,0],['runner','L',150,30],['grunt','R',180,70],['grunt','L',60,160]]},
   {at:2020,boss:true,spawns:[['sonnet','R',110,0],['grunt','L',40,'half'],['grunt','R',180,'half']]}]},
 {name:'옥상 서편',bg:{x:0,flip:true,tint:'#ff6a3a26'},L:3300,waves:[
   {at:240,spawns:[['runner','R',60,0],['grunt','L',170,30],['runner','R',180,60]]},
   {at:1120,spawns:[['grunt','R',40,0],['grunt','R',180,20],['runner','L',100,50],['grunt','L',40,150],['runner','R',120,200]]},
   {at:2020,boss:true,spawns:[['luna','R',110,0],['runner','L',60,'half'],['runner','R',170,'half']]}]},
 {name:'옥상 출입문',bg:{x:3010,flip:false,tint:'#0b123a40'},L:1280,waves:[
   {at:0,boss:true,spawns:[['luna','R',60,0],['sonnet','L',170,0]]}]}
]
const chapters=STAGES.map(s=>s.name)
// ───────────────────────── 전투 시뮬레이션 (고정 60틱) ─────────────────────────
const GY=470 // 깊이 z=0 일 때 발이 놓이는 화면 y
let mode='title',returnMode='title',narrative=true,record=0
try{record=+localStorage.afterRain_belt_01||0}catch{}
const G={tick:0,stage:0,cam:0,waveIdx:0,wave:null,waveT:0,spawnQ:[],ents:[],p:null,fx:[],stop:0,shake:0,slow:0,cutin:0,clearT:0,go:0,
 score:0,hits:0,best:0,style:0,rank:0,peak:0,comboT:0,rankPop:0,perfect:0,elapsed:0,say:'',sayT:0,lastFoe:null,lastFoeT:0,debug:false,dslow:false,intro:0,retry:null,training:0,lesson:true}
const ranks=['D','C','B','A','S','SS','SSS'],rankColors=['#fff','#91d9ff',mint,'#adff55',lemon,'#ff9742','#ff477b'],rankNeed=[0,8,18,30,46,66,90]

// ── 입력 ──
const keys={},pressAt={}
let tapInfo=null,dodgeReq=null,specialReq=0
function took(code){let t=pressAt[code];if(t!==undefined&&G.tick-t<=TUNE.buffer){delete pressAt[code];return true}return false}
function peek(code){let t=pressAt[code];return t!==undefined&&G.tick-t<=TUNE.buffer}
function gameKey(code){
 const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}
 if(dirs[code]){
  let [x,z]=dirs[code],p=G.p
  if(tapInfo&&tapInfo.code===code&&G.tick-tapInfo.t<=16){dodgeReq={x,z,face:tapInfo.face,t:G.tick};tapInfo=null}
  else tapInfo={code,t:G.tick,face:p.face}
  return
 }
 if(code==='KeyZ'||code==='KeyX'){
  let other=code==='KeyZ'?'KeyX':'KeyZ'
  if(keys[other]&&pressAt[other]!==undefined&&G.tick-pressAt[other]<=5){delete pressAt[other];specialReq=G.tick;return}
 }
 pressAt[code]=G.tick
}

// ── 공용 ──
function setSt(o,st){o.st=st;o.t=0}
function frameOf(seq,t){let a=0;for(let [f,d] of seq){a+=d;if(t<a)return f}return seq[seq.length-1][0]}
function seqLen(seq){return seq.reduce((a,b)=>a+b[1],0)}
function animFrame(set,name,t){let seq=ANIMS[set][name]||ANIMS[set].idle,L=seqLen(seq);return frameOf(seq,t%L)}
function sparks(){}  // 옛 불꽃: 효과 팩으로 대체
function ring(){}
function label(x,y,text,c,size=29){G.fx.push({k:'label',x,y,t:.6,text,c,size,vx:rand(-45,45),vy:-155})}
function burst(){}
function bang(){}
function say(t,d=70){G.say=t;G.sayT=d}
function trail(o,frame,sheet,metaKey){if(G.tick%3)return;G.fx.push({k:'trail',x:o.x,z:o.z,y:o.y,face:o.face,frame,sheet,meta:metaKey,t:.18})}

// ── 새 게임 / 구역 ──
function newRun(){
 G.score=G.best=G.perfect=G.elapsed=G.peak=0;G.lesson=true
 G.p={x:0,z:110,y:0,vx:0,vz:0,vy:0,face:1,hp:TUNE.playerHp,max:TUNE.playerHp,sp:30,atk:1,sk:{},st:'idle',t:0,inv:0,cd:0,chainT:0,linked:false,hitList:new Set(),hurtN:0,hurtT:0}
}
function checkpoint(){let p=G.p;G.retry={stage:G.stage,score:G.score,elapsed:G.elapsed,best:G.best,peak:G.peak,perfect:G.perfect,max:p.max,sp:p.sp,atk:p.atk,sk:{...p.sk},hp:p.hp}}
function restart(){let r=G.retry,p=G.p;Object.assign(G,{score:r.score,elapsed:r.elapsed,best:r.best,peak:r.peak,perfect:r.perfect});Object.assign(p,{max:r.max,sp:r.sp,atk:r.atk,sk:{...r.sk}});p.hp=p.max;beginStage(r.stage)}
function beginStage(n){
 G.stage=n;G.cam=0;G.waveIdx=0;G.wave=null;G.spawnQ=[];G.ents=[];G.fx=[];G.stop=G.shake=G.slow=G.cutin=G.clearT=G.go=0
 G.hits=G.style=G.rank=G.comboT=0;G.sayT=0;G.lastFoe=null;G.intro=70
 let p=G.p;Object.assign(p,{x:180,z:110,y:0,vx:0,vz:0,vy:0,face:1,inv:0,cd:0,chainT:0,linked:false,hurtN:0});setSt(p,'idle')
 if(n===2)p.x=260
 checkpoint();for(let k in pressAt)delete pressAt[k];dodgeReq=null;specialReq=0
 go('game');sound('ok');nextNote=0;beat=0
}
function go(m){mode=m;for(let k in keys)delete keys[k];for(let k in pressAt)delete pressAt[k];G.p&&(dodgeReq=null)}

// ── 웨이브 ──
function stageDef(){return STAGES[G.stage]}
function camLimit(){let s=stageDef(),w=s.waves[G.waveIdx];let lim=s.L-W;if(w&&!G.wave)lim=min(lim,w.at);if(G.wave)lim=G.wave.at;return max(0,lim)}
function updWaves(){
 let s=stageDef()
 if(!G.wave){
  let w=s.waves[G.waveIdx]
  if(w&&G.cam>=w.at-0.5){G.wave=w;G.waveT=0;G.spawnQ=w.spawns.map(a=>({type:a[0],side:a[1],z:a[2],when:a[3]}));G.go=0
   if(w.boss){let b=w.spawns.find(a=>ETYPES[a[0]].boss);if(b)say(G.stage===2?'FINAL  /  1 vs 2':'VS  '+ETYPES[b[0]].name,90)}}
  return
 }
 G.waveT++
 let alive=G.ents.filter(e=>e.st!=='dead').length,bossHalf=G.ents.some(e=>e.type.boss&&e.hp<=e.maxhp*.5)
 for(let q of G.spawnQ){
  if(q.done)continue
  let ready=q.when==='half'?bossHalf:G.waveT>=q.when
  if(ready&&alive<TUNE.maxOnScreen){spawn(q.type,q.side,q.z);q.done=true;alive++}
 }
 if(G.spawnQ.every(q=>q.done||q.when==='half'&&!G.ents.some(e=>e.type.boss))&&!G.ents.length){
  G.spawnQ.forEach(q=>q.done=true)
  G.wave=null;G.waveIdx++
  if(G.waveIdx>=s.waves.length){G.clearT=1;say('CLEAR!',120);sound('ok')}
  else{G.go=200;sound('ok')}
 }
}
function spawn(type,side,z){
 let t=ETYPES[type],hp=round(t.hp*(G.stage===2?.72:1)*(t.boss?1:1+G.stage*.12))
 let x=side==='R'?G.cam+W+70:G.cam-70
 let e={type,typeKey:type,sheet:t.sheet,meta:t.meta,x,z,y:0,vx:0,vz:0,vy:0,face:side==='R'?-1:1,hp,maxhp:hp,st:'enter',t:0,cd:rand(20,60),hitN:0,inv:0,flash:0,
  tok:false,slot:rand(0,1)<.5?1:-1,seed:rand(0,99),open:0,guardN:0,chainHits:0,juggle:0}
 e.type=t;G.ents.push(e)
}

// ── 플레이어 ──
function startMove(key){
 let p=G.p,m=MOVES[key];p.mv=key;p.trail=[];p.y0=max(p.y,1);p.x0=p.x;setSt(p,m.air?'aatk':'atk');p.hitList=new Set();p.hitAny=false
 if(!m.air&&!(m.pos&&key!=='k1')){
  // 깊이 보정: 앞쪽 가까운 적에게 z를 조금 맞춰 준다
  let ix=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0)
  if(ix)p.face=ix
  else{let e=nearest(170);if(e&&sign(e.x-p.x)!==p.face&&abs(e.x-p.x)<120)p.face=sign(e.x-p.x)||p.face}
  let e=nearest(190,p.face);if(e&&abs(e.z-p.z)<TUNE.zr+18)p.z=near(p.z,e.z,TUNE.assistZ)
 }
 if(m.inv)p.inv=max(p.inv,m.inv)
 sfx(SWING[key]||'swing0',.6)
 if(key==='launch'){sfx('leap',.5);fxAt('splash-09',p.x,GY+p.z,p.face)}
 if(m.dash){fxAt('dash-lines',p.x,GY+p.z-90,p.face,.7);fxAt('splash-05',p.x,GY+p.z,p.face);sfx('dash',.6)}
}
function nearest(range,face){let best=null,d=1e9;for(let e of G.ents){if(!hittable(e))continue;let dx=e.x-G.p.x;if(face&&sign(dx)!==face)continue;let n=abs(dx)+abs(e.z-G.p.z)*2;if(abs(dx)<range&&n<d){d=n;best=e}}return best}
function hittable(e){return e.st!=='dead'&&e.st!=='down'&&e.st!=='getup'&&e.st!=='enter'&&e.inv<=0}
// X: ↓+X 면 내려찍기, 아니면 킥 연타 (약약약 중 강 강)
// 같은 버튼 연타만 이어짐: 펀치 체인 다음은 펀치, 킥 체인 다음은 킥
function nextOf(f,first){let p=G.p,n=p.chainT>0&&p.chainNext;return n&&MOVES[n]&&MOVES[n].f===f?n:first}
function xMove(){
 let p=G.p
 if(keys.ArrowDown)return 'axe'
 return nextOf('k','k1')
}
function startDodge(r){
 let p=G.p
 let kind=r.z?'side':(r.x===r.face?'dash':'back')
 // 완벽 회피: 공격 직전(금색 테두리) 적이 있는가
 let threats=G.ents.filter(inWindow)
 p.hitList=new Set();p.mv=null
 if(kind==='dash'){setSt(p,'dash');p.face=r.x;p.runDir=r.x;p.inv=TUNE.dashInv}
 if(kind==='back'){setSt(p,'back');p.face=-r.x;p.inv=TUNE.backInv}
 if(kind==='side'){setSt(p,'side');p.sideDir=r.z;p.inv=TUNE.sideInv}
 p.cd=TUNE.dodgeCd*(p.sk.fast?.5:1);sfx('dash',.6);fxAt('splash-05',p.x,GY+p.z,p.face,.6);if(kind==='dash')fxAt('dash-lines',p.x,GY+p.z-90,p.face,.6)
 if(threats.length){
  G.training=0;G.lesson=false
  for(let e of threats)e.evaded=true
  G.slow=TUNE.slowPerfect;p.sp=min(100,p.sp+TUNE.spPerfect);if(p.sk.vamp)p.hp=min(p.max,p.hp+p.sk.vamp)
  addStyle('dodge',4);G.comboT=110
  let target=kind==='back'&&threats.map(e=>e).sort((a,b)=>abs(a.x-p.x)-abs(b.x-p.x)).find(e=>sign(e.x-p.x)===p.face&&abs(e.x-p.x)<380&&abs(e.z-p.z)<120)
  if(target){G.perfect++;setSt(p,'counter');p.ct=target;p.inv=40;say('퍼펙트 카운터!',60);fxScreen('speed-2')}
  else{say('완벽 회피!',50);fxScreen('speed-1')}
  sound('ok')
 }
}
function inWindow(e){
 if(e.st!=='atk'||e.ph!=='wind'||e.evaded)return false
 let left=e.phLen-e.pt
 return left<=TUNE.counterWin&&danger(e)
}
function danger(e){
 let p=G.p,m=EMOVES[e.mvKey],reach=m.box[1]+(m.lunge?m.lunge*seqLen(m.act)*.8:0)
 let dx=(p.x-e.x)*e.face
 return dx>-40&&dx<reach+30&&abs(p.z-e.z)<=TUNE.zr+10&&p.y<m.box[3]
}
function trySpecial(){
 let p=G.p
 if(!specialReq||G.tick-specialReq>TUNE.buffer)return false
 specialReq=0
 if(p.sp>=100){p.sp=0;startMove('super');p.burst=G.rank>=4;G.cutin=46;sound('burst');p.inv=90;return true}
 if(p.hp>TUNE.spinCost){p.hp-=TUNE.spinCost;startMove('spin');sound('air');return true}
 return false
}
function groundActions(ix){
 let p=G.p
 if(dodgeReq&&p.cd<=0){let r=dodgeReq;dodgeReq=null;startDodge(r);return true}
 if(trySpecial())return true
 if(took('KeyC')){setSt(p,'pre');p.jx=p.st==='run'?0:ix;return true}
 if(took('KeyZ')){startMove(keys.ArrowUp?'upper':nextOf('p','jab'));return true}
 if(took('KeyX')){if(keys.ArrowDown||!kcTry())startMove(xMove());return true}
 return false
}
function ykey(K,t){if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<=K[i][0]){let a=K[i-1],b=K[i],u=(t-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*u}return K[K.length-1][1]}
// 라이트 훅: 바로 날리지 않고, X로 이어 가지 않으면 끝날 때 날린다
function lateKnock(p,m){for(let e of p.hitList)if(e.st==='hurt'&&e.hp>0){setSt(e,'fall');e.juggle=1;e.y=1;e.vy=m.late.lv;e.vx=p.face*m.late.lx;e.blast=true;e.blastHit=new Set([e]);sound('heavy');G.shake=max(G.shake,8)}}
function trailPush(p,m){
 let fr=frameOf(m.seq,p.t),tp=(TIP[m.f]||{})[fr];if(!tp)return
 let f=frameInfo('sol',fr),x=p.x+p.face*(tp[0]-f.ax),h=p.y+(f.fy-tp[1]),T=p.trail||(p.trail=[])
 let l=T[T.length-1];if(l&&Math.hypot(l.x-x,l.h-h)<3){l.age=0;return}
 T.push({x,z:p.z,h,age:0,big:!!m.big,w:TRW[p.mv]||TRW[m.f]||12})
}
function updPlayer(){
 let p=G.p;p.t++
 if(p.trail){for(const q of p.trail)q.age++;p.trail=p.trail.filter(q=>q.age<10)}
 if(p.inv>0)p.inv--;if(p.cd>0)p.cd--;if(p.hurtT>0)p.hurtT--;else p.hurtN=0
 if(p.chainT>0){p.chainT--;if(!p.chainT){p.chainNext=null;p.linked=false}}
 if(dodgeReq&&G.tick-dodgeReq.t>TUNE.buffer)dodgeReq=null
 let ix=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0),iz=(keys.ArrowDown?1:0)-(keys.ArrowUp?1:0)
 let fast=p.sk.fast?1.15:1
 switch(p.st){
 case 'idle':case 'walk':{
  if(groundActions(ix))break
  p.vx=ix*TUNE.walkX;p.vz=iz*TUNE.walkZ;if(ix)p.face=ix
  let st=ix||iz?'walk':'idle';if(st!==p.st)setSt(p,st)
  break}
 case 'run':{
  if(dodgeReq&&p.cd<=0&&(dodgeReq.z||dodgeReq.x!==p.runDir)){let r=dodgeReq;dodgeReq=null;startDodge(r);break}
  if(trySpecial())break
  if(took('KeyZ')){startMove('dpunch');break}
  if(took('KeyX')){startMove('dkick');p.vy=7.5;p.y=1;p.vx=p.face*9.5;break}
  if(took('KeyC')){setSt(p,'pre');p.running=true;break}
  if(ix!==p.runDir){setSt(p,'brake');p.bk='brake';break}
  p.vx=p.runDir*TUNE.runX*fast;p.vz=iz*TUNE.walkZ*.7;trail(p,animFrame('sol','run',p.t),'sol','sol')
  break}
 case 'brake':{
  p.vx*=p.bk==='brake'?.88:.8;p.vz=0
  if(p.t>2&&groundActions(ix))break
  if(p.t>=seqLen(ANIMS.sol[p.bk||'brake']))setSt(p,'idle');break}
 case 'pre':{
  p.vx*=.5;p.vz*=.5
  if(p.t>=3){let run=p.running;p.running=false;setSt(p,'jump');p.vy=TUNE.jumpV;p.y=1;p.vx=run?p.face*TUNE.runJumpX:ix*TUNE.jumpX;p.vz=iz*1.8;p.knees=0;p.kicked=false;sound('air');if(ix)p.face=ix}
  break}
 case 'jump':{
  if(took('KeyX')&&!p.kicked){p.kicked=true;startMove('akick');break}
  if(took('KeyZ')&&p.knees<2){p.knees++;startMove('aknee');break}
  if(trySpecial())break
  break}
 case 'kc':kcTick();break
 case 'land':{p.vx*=.6;p.vz=0;if(p.t>=5)setSt(p,'idle');else if(p.t>=2&&groundActions(ix))break;break}
 case 'atk':{
  let m=MOVES[p.mv],L=seqLen(m.seq)
  p.vx*=.7;p.vz=0
  if(m.glide&&p.t>=m.glide[0]&&p.t<=m.glide[1])p.vx=p.face*m.glide[2]*fast
  if(m.step&&p.t<m.hit[0])p.vx=p.face*m.step
  if(p.mv==='rush')p.vx=p.t<6?p.face*6:p.vx
   if(p.mv==='super')superTick(p)
  // 회피 캔슬: 기본기 중 언제든
  if(dodgeReq&&p.cd<=0&&!['super','spin','rush'].includes(p.mv)){let r=dodgeReq;dodgeReq=null;startDodge(r);break}
  if(p.mv==='upper'&&p.hitAny&&p.t>=m.hit[0]&&took('KeyC')){setSt(p,'jump');p.vy=TUNE.jumpV*.92;p.y=1;p.vx=p.face*1.5;p.vz=0;p.knees=0;p.kicked=false;sound('air');break}
  // 대시로 붙기 (쇼케이스 회오리): 적 앞까지 잔상 남기며 미끄러진다
  if(m.dash&&p.t<m.dash.t){let e=nearest(520,p.face);p.vx=e&&abs(e.x-p.x)>m.dash.stop?p.face*m.dash.v:0;trail(p,frameOf(m.seq,p.t),'sol','sol')}
  // 공중 기술: 정해 둔 높이 곡선을 따른다
  // 발차기 팩: 원본 연출의 위치·높이 궤적을 그대로 따른다
  if(m.pos){let q=m.pos[min(p.t,m.pos.length-1)];p.vx=0;p.x=p.x0+p.face*q[0];p.vy=q[1]-p.y;if(q[1]<=0&&p.y<=0){p.y=0;p.vy=0}}
  if(m.ykeys){let tg=ykey(m.ykeys,p.t)*(m.yrel?p.y0:1);p.vy=tg-p.y;if(tg<=0&&p.y<=0){p.y=0;p.vy=0}}
  if(m.sw&&p.t>=max(0,m.hit[0]-5)&&p.t<=(m.hit2||m.hit)[1]+1)trailPush(p,m)
  if(m.hit&&p.t>=m.hit[0]&&p.t<=m.hit[1])attackCheck(p,m)
  if(m.hit2){if(p.t===m.hit2[0])p.hitList=new Set();if(p.t>=m.hit2[0]&&p.t<=m.hit2[1])attackCheck(p,{...m,...m.h2})}
  if(m.late&&p.t===L-2)lateKnock(p,m)
  // 연계: 펀치 → 다음 펀치 / 킥
  let canChain=m.chain!==undefined&&p.t>=m.chain&&(!m.chainEnd||p.t<=m.chainEnd)
  if(canChain&&m.f==='r'&&peek('KeyX')){took('KeyX');startMove(m.next);break}
  if(canChain&&p.mv==='rhook'&&p.hitAny&&peek('KeyX')){took('KeyX');startMove('sk');break}
  if(canChain&&m.f!=='r'&&peek('KeyZ')){took('KeyZ');let n=m.f==='p'&&m.next?m.next:'jab';startMove(keys.ArrowUp?'upper':n);break}
  if(canChain&&peek('KeyX')){took('KeyX');p.chainNext=m.f==='k'?m.next:null;p.chainT=TUNE.chainT;startMove(xMove());break}
  if(p.t>=L){
   if(m.chain!==undefined){p.chainNext=m.next;p.chainT=TUNE.chainT;p.linked=p.linked||p.hitAny}
   else{p.chainNext=null;p.linked=false;p.chainT=0}
   if(p.y>1){setSt(p,'jump');p.vy=0;p.kicked=true;p.knees=2}else setSt(p,'idle')}
  break}
 case 'aatk':{
  let m=MOVES[p.mv]
  if(m.hit){if(p.t>=m.hit[0]&&p.t<=m.hit[1])attackCheck(p,m);if(p.t>=seqLen(m.seq)){setSt(p,'jump');p.st='jump'}}
  else attackCheck(p,m)
  if(p.mv==='dkick')trail(p,'K10','sol','sol')
  break}
 case 'dash':{
  p.vx=p.face*TUNE.dashX*fast*(p.t<3?.35:1-p.t/(TUNE.dashT*2.4));p.vz=iz*2;trail(p,animFrame('sol','dash',p.t),'sol','sol')
  if(p.t>=3&&took('KeyZ')){startMove('dpunch');break}
  if(p.t>=3&&took('KeyX')){startMove('dkick');p.vy=7.5;p.y=1;p.vx=p.face*9.5;break}
  if(p.t>=TUNE.dashT){if(ix===p.runDir)setSt(p,'run');else{setSt(p,'brake');p.bk='dstop'}}
  break}
 case 'back':{
  p.vx=-p.face*TUNE.backX*(1-p.t/TUNE.backT);p.vz=0;trail(p,'O1','sol','sol')
  if(p.t>=TUNE.backT)setSt(p,'idle');else if(p.t>=8&&groundActions(ix))break
  break}
 case 'side':{
  p.vz=p.sideDir*TUNE.sideZ*(1-p.t/TUNE.sideT);p.vx=ix*2;trail(p,'R2','sol','sol')
  if(p.t>=TUNE.sideT)setSt(p,'idle');break}
 case 'counter':{
  let e=p.ct
  if(p.t<9){p.vx=-p.face*7;p.vz=0;trail(p,'O1','sol','sol');break}
  if(!e||!G.ents.includes(e)||e.st==='dead'){setSt(p,'idle');break}
  if(p.t===9){sfx('dash',.6);fxAt('splash-05',p.x,GY+p.z,p.face,.6)}
  p.face=sign(e.x-p.x)||p.face
  p.vx=p.face*26;p.vz=clamp((e.z-p.z)*.5,-14,14);trail(p,'U7','sol','sol')
  if(abs(e.x-p.x)<=92||p.t>34){p.vx=0;startMove('rush');p.inv=24}
  break}
 case 'hurt':{p.vx*=.8;p.vz=0;if(p.t>=p.stun)setSt(p,'idle');break}
 case 'fall':break
 case 'down':{p.vx=0;p.vz=0;if(p.t>=(p.hp<=0?999:34)){setSt(p,'getup');p.inv=60}break}
 case 'getup':{if(p.t>=16){setSt(p,'idle');p.inv=50}break}
 case 'win':{p.vx=p.vz=0;break}
 }
 // 물리
 p.x+=p.vx;p.z+=p.vz
 if(p.y>0||p.vy>0){
  p.y+=p.vy;p.vy-=TUNE.grav
  if(p.mv==='aknee'&&p.st==='aatk')p.vy-=0
  if(p.y<=0){p.y=0;p.vy=0
   if(p.st==='fall'){setSt(p,'down');sound('fall');G.shake=max(G.shake,6)}
   else if(p.st==='jump'||p.st==='aatk'){setSt(p,'land');p.vx*=.3;fxAt('splash-11',p.x,GY+p.z,p.face,.7);sfx('splash',.6)}
  }
 }else if(p.st==='jump'||p.st==='aatk'&&MOVES[p.mv].air){setSt(p,'land')}
 let s=stageDef()
 p.x=clamp(p.x,G.cam+40,min(s.L-40,G.cam+W-40));p.z=clamp(p.z,TUNE.depth[0],TUNE.depth[1])
}
function superTick(p){
 // 필살기: 6~7타 연속 후 마무리 어퍼. 6틱마다 같은 적을 다시 때릴 수 있다
 if(p.t%6===0)p.hitList=new Set()
 if(p.t<40)p.vx=p.face*2.5
 if(p.burst&&p.t%8===0){fxAt('hit-jab',p.x+p.face*rand(60,300),GY+p.z-rand(60,200),p.face,.6);fxBeat(.6)}
}

// ── 판정 ──
function boxWorld(o,box){let a=o.x+o.face*box[0],b=o.x+o.face*box[1];return [min(a,b),max(a,b),o.y+box[2],o.y+box[3]]}
function hurtWorld(o){
 if(o.st==='fall'||o.st==='down')return [o.x-48,o.x+48,o.y-10,o.y+100]
 let h=TUNE.hurtBox;return [o.x+h[0],o.x+h[1],o.y+h[2],o.y+h[3]]
}
function overlap(a,b){return a[0]<b[1]&&b[0]<a[1]&&a[2]<b[3]&&b[2]<a[3]}
function attackCheck(p,m){
 let zr=p.mv==='super'?(p.burst?400:70):p.mv==='spin'?40:TUNE.zr
 let box=m.box
 if(p.mv==='super'&&p.burst)box=[-700,700,0,300]
 let hb=boxWorld(p,box)
 for(let e of G.ents){
  if(p.hitList.has(e)||e.inv>0&&!['super'].includes(p.mv)||e.st==='dead'||e.st==='down'||e.st==='getup'||e.st==='kc'||e.st==='fall'&&e.juggle>=3||e.st==='enter'&&abs(e.x-G.cam-640)>660)continue
  if(abs(e.z-p.z)>zr)continue
  if(!overlap(hb,hurtWorld(e)))continue
  p.hitList.add(e);hitEnemy(e,m,hb)
 }
}
function hitEnemy(e,m,hb){
 let p=G.p,key=p.mv,dir=key==='spin'||key==='super'&&p.burst?sign(e.x-p.x)||1:p.face
 let hx=(max(hb[0],e.x-30)+min(hb[1],e.x+30))/2,hy=GY+e.z-((max(hb[2],e.y)+min(hb[3],e.y+200))/2)
 // 루나 가드: 앞에서 오는 일반 공격을 막는다. 공격 직후 빈틈, 뒤, 필살기, 카운터는 통한다
 let front=sign(p.x-e.x)===e.face
 if(e.type.guard&&front&&e.open<=0&&['idle','walk','guard'].includes(e.st)&&!['super','rush','spin'].includes(key)){
  e.guardN++;setSt(e,'guard');e.vx=dir*4;G.stop=3;fxAt('hit-jab',hx,hy,-dir,.45);sfx('kick0',.45);fxBeat(.45)
  label(e.x,GY+e.z-250,'가드',ice,26)
  if(e.guardN>=4){e.guardN=0;e.open=80;setSt(e,'hurt');e.stun=40;say('가드 붕괴!',50);fxAt('hit-side',hx,hy,dir,FXS);sfx('kick1',.9);fxBeat(1.2)}
  p.hitAny=true;return
 }
 if(e.st==='down'){ // 내려찍기: 쓰러진 적 추가타
  let d=max(1,round(m.dmg*.6*p.atk));e.hp-=d;e.flash=6;e.t=0;e.y=1;e.vy=3;setSt(e,'fall');e.juggle=9;G.lastFoe=e;G.lastFoeT=240;p.hitAny=true
  G.stop=max(G.stop,TUNE.hitstop.heavy);G.shake=max(G.shake,10);fxAt('hit-spin',hx,GY+e.z-60,dir,FXS);sfx('kick3',.9);fxBeat(1.3);label(e.x,GY+e.z-120,d,lemon,44);countHit(key,d)
  if(e.hp<=0&&!e.koMarked){e.koMarked=true;G.score+=e.type.score}
  return}
 let armor=e.type.armor&&e.st==='atk'&&e.ph!=='rec'&&EMOVES[e.mvKey].heavy&&!['super','rush'].includes(key)
 let dmg=m.dmg*p.atk*(G.slow>0?1.35:1)
 if(key==='k6'&&p.sk.link)dmg+=p.sk.link
 if(p.mv==='super'&&p.burst)dmg*=1.5
 if(e.st==='fall')dmg*=max(.45,1-e.juggle*.12)
 if(armor)dmg*=.5
 dmg=max(1,round(dmg));e.hp-=dmg;e.flash=6;G.lastFoe=e;G.lastFoeT=240
 p.hitAny=true;p.sp=min(100,p.sp+(key==='super'?0:TUNE.spPerHit*(p.sk.charge?2:1)))
 let knock=m.knock,heavy=!!knock&&knock!=='pop'||m.dmg>=12
 if(key==='super'&&p.t>=40)knock='launch'
 if(armor){label(e.x,GY+e.z-250,'아머',mint,24)}
 else{
  if(e.st!=='fall'&&!knock){e.chainHits++;if(e.chainHits>=9)knock='down'}
  if(e.hp<=0)knock=knock==='blast'?'blast':'down'
  if(e.st==='atk'){e.ph=null}
  if(!knock){
   if(e.st==='fall'){e.vy=max(e.vy,m.jv||5);if(m.jx)e.vx=dir*m.jx;e.juggle++}
   else{setSt(e,'hurt');e.stun=m.stun||14;e.vx=dir*(m.kb||3);e.hk=m.big||m.dmg>=10?'stagger':(e.hitN=(e.hitN||0)+1)%2?'hurtHi':'hurtLo'}
  }else{
   if(knock==='slam'){if(e.st!=='fall'){setSt(e,'fall');e.juggle=1}e.y=max(e.y,1);e.vy=-17;e.vx=dir*1.2;e.slam=true;e.blast=false}
   else if(knock==='pop'&&e.st!=='fall'&&e.y<=0&&key!=='super'){setSt(e,'hurt');e.stun=18;e.vx=dir*2;e.hk='hurtHi'}
   else{
    let wasFall=e.st==='fall'
    if(!wasFall){setSt(e,'fall');e.juggle=0}
    e.juggle++;e.y=max(e.y,1);e.vy=max(e.vy,(m.lv||6)*(e.juggle>6?.5:1));e.vx=dir*(m.lx||4);e.blast=knock==='blast';e.fin=!!m.fin;e.blastHit=new Set([e])
    e.chainHits=0
    if(e.hp<=0){e.vy=max(e.vy,8);e.vx=dir*max(6,abs(e.vx))}
   }
  }
 }
 if(e.hp<=0&&!e.koMarked){e.koMarked=true;G.score+=e.type.score;if(e.type.boss){G.stop=16;say('K.O.!',80);beep(207,29,.54,.32)}}
 // 손맛
 G.stop=max(G.stop,e.hp<=0?TUNE.hitstop.finish:heavy?TUNE.hitstop.heavy:TUNE.hitstop.light)
  let big=m.big||0;if(knock&&knock!=='pop')big=max(big,2);if(e.hp<=0)big=2
 fxHit(key,hx,hy,dir,big)
 label(e.x+rand(-20,20),hy-50,dmg,heavy?lemon:'#fff',heavy?44:30)
 countHit(key,dmg)
 if(p.st==='aatk'&&key==='aknee'){p.vy=max(p.vy,4.5)}
}
function addStyle(key,v){
 let p=G.p
 let fresh=key!==G.lastStyleKey;G.lastStyleKey=key
 G.style+=v*(fresh?1:.45)
 let r=0;for(let i=0;i<rankNeed.length;i++)if(G.style>=rankNeed[i])r=i
 if(r>G.rank)G.rankPop=1
 G.rank=r;G.peak=max(G.peak,r)
}
function countHit(key,dmg){G.hits++;G.lastNm=MOVES[key]?.nm||G.lastNm;G.best=max(G.best,G.hits);G.comboT=110;G.score+=dmg*10*(1+G.rank*.25);addStyle(key,(MOVES[key]?.style||1))}
function resetCombo(){G.hits=0;G.style=0;G.rank=0;G.comboT=0;G.lastStyleKey=null}
function hurtPlayer(e,m){
 let p=G.p,dir=e.face
 p.hp=max(0,p.hp-m.dmg);p.hurtN++;p.hurtT=90;resetCombo();p.chainT=0;p.linked=false;p.mv=null
 G.shake=max(G.shake,10);G.stop=max(G.stop,5);sound('hurt')
 label(p.x,GY+p.z-p.y-230,'−'+m.dmg,hot,40);fxAt('hit-hook-l',p.x,GY+p.z-p.y-130,-p.face,.6);sfx('kick1',.7)
 if(m.knock||p.hurtN>=3||p.hp<=0||p.y>0){setSt(p,'fall');p.vy=max(6,m.lv||6);p.y=max(p.y,1);p.vx=dir*max(4,m.lx||4);p.hurtN=0}
 else{setSt(p,'hurt');p.stun=m.stun||16;p.vx=dir*(m.kb||3)}
}

// ── 적 ──
function eRange(k){return {jab:92,jab2:92,kick:122,slide:210,upper:70,rush:250}[k]||95}
function pickMove(e){
 let p=G.p,t=e.type,dx=abs(p.x-e.x)
 if(t.boss&&p.y>40&&dx<160)return 'upper'
 let list=t.moves
 if(dx>200){let far=list.filter(k=>k==='slide'||k==='rush');if(far.length&&random()<.7)return far[floor(random()*far.length)]}
 let near=list.filter(k=>k!=='slide'&&k!=='rush');return near[floor(random()*near.length)]||list[0]
}
function startEAtk(e,key){
 e.mvKey=key;setSt(e,'atk');e.ph='wind';e.pt=0;e.evaded=false;e.hitDone=false
 e.phLen=round(seqLen(EMOVES[key].wind)*e.type.wind*(G.stage===2?.85:1));e.face=sign(G.p.x-e.x)||e.face
 if(e.type.boss||key==='slide'||key==='rush')sound('warn')
}
function directTokens(){
 let p=G.p;for(let e of G.ents)if(e.rest>0){e.rest--;e.tok=false}
 let cands=G.ents.filter(e=>['idle','walk','atk','hover'].includes(e.st)&&!(e.rest>0))
 let need=G.stage===2?2:TUNE.maxAttackers
 cands.sort((a,b)=>(b.tok-a.tok)||(b.type.boss-a.type.boss)||(abs(a.x-p.x)-abs(b.x-p.x)))
 for(let e of G.ents)if(!cands.includes(e))e.tok=false
 let n=0;for(let e of cands){e.tok=n<need;if(e.tok)n++}
 // 둘이 같은 쪽이면 한 명은 반대편으로 돌아 들어간다 (포위)
 let at=cands.filter(e=>e.tok&&e.st!=='atk')
 if(at.length===2&&sign(at[0].x-p.x)===sign(at[1].x-p.x)){let far=abs(at[0].x-p.x)>abs(at[1].x-p.x)?at[0]:at[1];far.flank=-sign(far.x-p.x)}
}
function updEnemy(e,i){
 let p=G.p;e.t++
 if(e.st==='kc')return
 if(e.inv>0)e.inv--;if(e.flash>0)e.flash--;if(e.cd>0)e.cd--;if(e.open>0)e.open--;if(e.tokT>0)e.tokT--
 let dx=p.x-e.x,dz=p.z-e.z,t=e.type
 switch(e.st){
 case 'enter':{
  let tx=e.x<G.cam+W/2?G.cam+90:G.cam+W-90
  e.vx=sign(tx-e.x)*t.run;e.face=sign(e.vx)||e.face;e.vz=0
  if(abs(tx-e.x)<12)setSt(e,'idle')
  break}
 case 'idle':case 'walk':case 'hover':{
  e.face=sign(dx)||e.face
  if(e.tok){
   if(!e.next)e.next=pickMove(e)
   let r=eRange(e.next),side=e.flank||(sign(e.x-p.x)||e.slot)
   let tx=p.x+side*r*.82,tz=p.z
   let lunge=e.next==='slide'||e.next==='rush'
   let inRange=lunge?abs(dx)>110&&abs(dx)<r+40:abs(abs(dx)-r*.82)<26
   if(inRange&&abs(dz)<=9&&e.cd<=0&&p.st!=='down'&&p.st!=='getup'){e.flank=0;e.vx=e.vz=0;startEAtk(e,e.next);e.next=null;break}
   let sp=t.walk*(e.flank?1.25:1)
   e.vx=clamp((tx-e.x)*.08,-sp,sp);e.vz=clamp((tz-e.z)*.1,-sp*.8,sp*.8)
   if(e.flank&&abs(tx-e.x)<30)e.flank=0
  }else{
   // 대기조: 거리를 두고 빙빙 돌며 기회를 본다
   let side=sign(e.x-p.x)||e.slot,tx=p.x+side*(250+(i%3)*55),tz=clamp(p.z+e.slot*55*sin(G.tick/90+e.seed),TUNE.depth[0],TUNE.depth[1])
   let sp=t.walk*.55
   e.vx=clamp((tx-e.x)*.05,-sp,sp);e.vz=clamp((tz-e.z)*.05,-sp,sp)
  }
  let moving=abs(e.vx)+abs(e.vz)>.4
  if(e.st!=='walk'&&moving)setSt(e,'walk');else if(e.st==='walk'&&!moving)setSt(e,'idle')
  break}
 case 'atk':{
  let m=EMOVES[e.mvKey];e.pt++;e.vz=0
  if(e.ph==='wind'){e.vx*=.7;if(e.pt>=e.phLen){e.ph='act';e.pt=0;if(m.lunge)e.vx=e.face*m.lunge}}
  else if(e.ph==='act'){
   if(m.lunge)e.vx=e.face*m.lunge*(1-e.pt/(seqLen(m.act)+6));else e.vx=e.pt<3?e.face*3:e.vx*.7
   if(!e.hitDone&&!e.evaded&&p.inv<=0&&!['down','getup','fall'].includes(p.st)&&abs(dz)<=TUNE.zr){
    if(overlap(boxWorld(e,m.box),hurtWorld(p))){e.hitDone=true;hurtPlayer(e,m)}
   }
   if(e.pt>=seqLen(m.act)){e.ph='rec';e.pt=0}
  }else if(e.ph==='rec'){
   e.vx*=.75
   if(e.pt>=seqLen(m.rec)){
    if(m.then&&(e.hitDone||random()<.6)){startEAtk(e,m.then);break}
    setSt(e,'idle');e.cd=t.boss?rand(16,42):rand(35,85);e.open=t.guard?55:0
    if(!t.boss&&random()<.5){e.tok=false;e.rest=rand(50,130)}
   }
  }else{setSt(e,'idle')}
  break}
 case 'guard':{e.vx*=.8;e.vz=0;if(e.t>=12)setSt(e,'idle');break}
 case 'hurt':{e.vx*=.82;e.vz=0;if(e.t>=e.stun){setSt(e,'idle');e.cd=max(e.cd,t.boss?10:24)}break}
 case 'fall':{
  e.vz=0
  if(e.blast&&abs(e.vx)>4){
   for(let o of G.ents){
    if(e.blastHit.has(o)||!hittable(o)||o.st==='fall')continue
    if(abs(o.x-e.x)<56&&abs(o.z-e.z)<26&&e.y<120){
     e.blastHit.add(o);let d=round(10*(p.sk.bowl||1));o.hp-=d;o.flash=6;setSt(o,'fall');o.y=1;o.vy=6;o.vx=sign(e.vx)*6;o.juggle=1;o.blast=false
     G.stop=max(G.stop,6);G.shake=max(G.shake,8);fxAt('hit-hook-r',o.x,GY+o.z-120,1,FXS);sfx('kick2',.8);fxBeat(1);label(o.x,GY+o.z-230,d,lemon,38);countHit('bowl',d);say('연쇄 충돌!',40)
     if(o.hp<=0&&!o.koMarked){o.koMarked=true;G.score+=o.type.score}
    }
   }
  }
  break}
 case 'down':{e.vx*=.7;if(e.hp<=0){setSt(e,'dead');break}if(e.t>=(t.boss?30:40)){setSt(e,'getup');e.inv=22}break}
 case 'getup':{e.vx=0;if(e.t>=18){
   // 기상 반격: 일어날 때 바로 붙어 있으면 무적 상태로 걷어찬다
   if(abs(p.x-e.x)<135&&abs(p.z-e.z)<34&&p.st!=='down'&&p.st!=='getup'){e.face=sign(p.x-e.x)||e.face;startEAtk(e,'wake');e.inv=24;label(e.x,GY+e.z-250,'기상 반격!',hot,24)}
   else{setSt(e,'idle');e.cd=max(e.cd,t.boss?8:30);e.inv=30}}break}
 case 'dead':{e.vx*=.8;break}
 }
 // 물리
 e.x+=e.vx;e.z+=e.vz
 if(e.st==='hurt'||e.st==='guard'||e.st==='down')e.vx*=.9
 if(e.y>0||e.vy>0){
  e.y+=e.vy;e.vy-=TUNE.grav*.95
  if(e.y<=0){
   e.y=0
   if(e.st==='fall'){
    if(e.fin){e.fin=false;fxBeat(1.41);G.stop=max(G.stop,6);fxAt('hit-ground',e.x,GY+e.z,1,.8);fxAt('splash-10',e.x,GY+e.z,1,.7);sfx('kick7',1)}
    if(e.slam){e.slam=false;fxBeat(1.75);G.stop=max(G.stop,8);fxAt('hit-ground',e.x,GY+e.z,1,.8);fxAt('splash-10',e.x,GY+e.z,1,.7);sfx('kick7',1)}
    if(e.vy<-8&&!e.bounced){e.bounced=true;e.vy=4.5;e.y=1;e.vx*=.5;G.shake=max(G.shake,5);sound('land')}
    else{e.vy=0;e.bounced=false;setSt(e,'down');e.vx*=.4;fxAt('splash-04',e.x,GY+e.z,sign(e.vx)||1,.7);sfx('splash',.7)}
   }else e.vy=0
  }
 }
 // 벽 튕김
 if(e.st==='fall'&&e.blast&&(e.x<G.cam+40||e.x>G.cam+W-40)){e.x=clamp(e.x,G.cam+40,G.cam+W-40);e.vx*=-.45;e.vy=max(e.vy,5);e.blast=false;G.shake=max(G.shake,10);fxAt('hit-side',e.x,GY+e.z-e.y-100,-sign(e.vx)||1,.6);sfx('kick3',.7);fxBeat(1)}
 if(e.st!=='enter')e.x=clamp(e.x,G.cam+30,G.cam+W-30)
 e.z=clamp(e.z,TUNE.depth[0],TUNE.depth[1])
}
function separate(){
 let es=G.ents
 for(let i=0;i<es.length;i++)for(let j=i+1;j<es.length;j++){
  let a=es[i],b=es[j];if(a.st==='fall'||b.st==='fall'||a.st==='dead'||b.st==='dead')continue
  let dx=b.x-a.x,dz=b.z-a.z
  if(abs(dx)<52&&abs(dz)<18){let push=(52-abs(dx))*.06*(sign(dx)||1);a.x-=push;b.x+=push}
 }
}

// ── 한 틱 ──
function tick(){
 G.tick++
 if(mode==='scene'||mode==='up'){quiet();return}
 if(mode!=='game')return
 music()
 updFx();updCam()
 if(G.kc)G.camY=0;else if(G.p){let ty=clamp((G.p.y-70)*.6,0,130);G.camY=(G.camY||0)+(ty-(G.camY||0))*.12}
 if(G.sayT>0)G.sayT--;if(G.rankPop>0)G.rankPop=max(0,G.rankPop-.05);if(G.lastFoeT>0)G.lastFoeT--
 if(G.intro>0){G.intro--;if(G.intro>40)return}
 if(G.stop>0){G.stop--;return}
 if(G.cutin>0){G.cutin--;return}
 G.elapsed+=1/60
 if(G.comboT>0){G.comboT--;if(!G.comboT)resetCombo()}
 updPlayer()
 let slowStep=G.slow>0?(G.tick%4===0):true
 if(G.slow>0)G.slow--
 if(G.training>0){G.training--;slowStep=G.tick%8===0}
 if(slowStep){directTokens();G.ents.forEach(updEnemy);separate()}
 for(let e of G.ents)if(e.st==='dead'&&e.t>46)e.gone=true
 if(G.lastFoe?.gone)G.lastFoe=null
 G.ents=G.ents.filter(e=>!e.gone)
 // 처음 한 번은 카운터 타이밍을 알려 주려고 시간을 늦춘다
 if(G.lesson&&!G.training&&G.p.cd<=0&&G.ents.some(e=>inWindow(e)&&sign(e.x-G.p.x)===G.p.face)){G.training=50;G.lesson=false}
 // 카메라
 let p=G.p,target=p.x-560
 G.cam=clamp(max(G.cam,min(target,camLimit())),0,max(0,stageDef().L-W))
 updWaves()
 if(G.go>0)G.go--
 if(G.clearT>0){G.clearT++;if(G.clearT===40&&p.st!=='fall'&&p.st!=='down')setSt(p,'win');if(G.clearT>110)clearStage()}
 if(p.hp<=0&&p.st==='down'&&p.t>50)finish('lose')
}
function updFx(){
 let dt=1/60
 for(let f of G.fx){f.t-=dt;if(f.vx!==undefined){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=dt*(f.k==='spark'?740:100)}}
 G.fx=G.fx.filter(f=>f.t>0)
 if(G.shake>0)G.shake=max(0,G.shake-.7)
}
// ───────────────────────── 그리기 ─────────────────────────
const SHEETS={}
// 패거리 대역: 피부색은 두고 나머지 색만 돌려 다른 인물처럼 보이게 한다 (임시)
function recolor(img,hue,tint){
 let c=document.createElement('canvas');c.width=img.width;c.height=img.height
 let g=c.getContext('2d');g.drawImage(img,0,0)
 let d=g.getImageData(0,0,c.width,c.height),a=d.data
 for(let i=0;i<a.length;i+=4){
  if(a[i+3]<8)continue
  let r=a[i],gg=a[i+1],b=a[i+2]
  let skin=r>185&&gg>140&&b>110&&r>gg&&r-b>22&&r-b<95
  if(skin)continue
  // RGB → HSL 회전
  let R=r/255,Gc=gg/255,B=b/255,mx=max(R,Gc,B),mn=min(R,Gc,B),l=(mx+mn)/2,h=0,s=0
  if(mx!==mn){let dd=mx-mn;s=l>.5?dd/(2-mx-mn):dd/(mx+mn);h=mx===R?(Gc-B)/dd+(Gc<B?6:0):mx===Gc?(B-R)/dd+2:(R-Gc)/dd+4;h/=6}
  h=(h+hue)%1
  if(l<.32){l=l*.8+tint[3]*.2;h=tint[0];s=max(s,tint[1])} // 어두운 옷감은 지정 색으로
  else if(s<.12&&l>.7){h=tint[0];s=tint[2];l=l*.93}      // 흰 옷은 옅게 물들인다
  let q=l<.5?l*(1+s):l+s-l*s,pp=2*l-q,f=t=>{t=(t+1)%1;return t<1/6?pp+(q-pp)*6*t:t<.5?q:t<2/3?pp+(q-pp)*(2/3-t)*6:pp}
  a[i]=f(h+1/3)*255;a[i+1]=f(h)*255;a[i+2]=f(h-1/3)*255
 }
 g.putImageData(d,0,0);return c
}
function prepareSheets(){
 SHEETS.sol=IMG.sol;SHEETS.solk=IMG.solk;SHEETS.son=IMG.son;SHEETS.luna=IMG.luna
 SHEETS.g1=recolor(IMG.son,.55,[.98,.55,.0,.22])   // 붉은 교복 + 푸른 머리
 SHEETS.g2=recolor(IMG.luna,.12,[.6,.35,.45,.2])   // 보라 교복 + 연노랑 재킷
}
function frameInfo(metaKey,frame){
 let m=META[metaKey][frame]||META[metaKey].N8||META[metaKey].P0,f=(FIX[metaKey]||{})[frame]||{}
 return {sx:m[0],sy:m[1],w:m[2],h:m[3],ax:m[4]-(f.dx||0),fy:(f.air?m[3]-4:m[5])+(f.dy||0)}
}
function drawSprite(sheet,metaKey,frame,x,z,y,face,o={}){
 let f=frameInfo(metaKey,frame),img=SHEETS[sheet==='sol'&&frame[0]==='Q'?'solk':sheet]
 let sx=x-G.cam,sy=o.reflect?GY+z+y*.47:GY+z-y
 push();move(sx,sy)
 if(o.alpha!==undefined)ctx.globalAlpha=o.alpha
 if(o.down){move(face*f.fy*.45,-f.ax*.95);scale(face,1);rot(-PI/2)}
 else{scale(face,o.reflect?-.47:1);if(o.rot)rot(o.rot)}
 if(o.sy)scale(1,o.sy)
 if(o.glow){ctx.shadowColor=o.glow;ctx.shadowBlur=22}
 if(o.flash)ctx.filter='brightness(2.6) saturate(.4)'
 if(o.tint)ctx.filter=o.tint
 ctx.drawImage(img,f.sx,f.sy,f.w,f.h,-f.ax,-f.fy,f.w,f.h)
 if(o.glow){ctx.shadowBlur=8;ctx.drawImage(img,f.sx,f.sy,f.w,f.h,-f.ax,-f.fy,f.w,f.h)}
 pop()
}
function playerFrame(p){
 let A=(n)=>animFrame('sol',n,p.t)
 switch(p.st){
  case 'idle':return A('idle')
  case 'walk':return animFrame('sol','walk',floor(p.t*(abs(p.vx)>0?1:.8)))
  case 'run':return A('run')
  case 'brake':return A(p.bk||'brake')
  case 'pre':return A('pre')
  case 'jump':return A('jump')
  case 'land':return A('land')
  case 'atk':case 'aatk':return frameOf(MOVES[p.mv].seq,p.t)
  case 'dash':return A('dash')
  case 'back':return A('back')
  case 'side':return A('side')
  case 'counter':return p.t<9?'O1':'U7'
  case 'hurt':case 'fall':case 'down':return A('hurt')
  case 'getup':return A('getup')
  case 'win':return A('win')
 }
 return 'P0'
}
function enemyFrame(e){
 let S=ANIMS[e.meta]
 if(S){ // 전용 맞기·다운·기상 그림이 있는 적
  let B=n=>frameOf(S[n],e.t)
  switch(e.st){
   case 'idle':if(S.idle)return B('idle');break
   case 'guard':return e.t<10?B('guardHit'):B('guard')
   case 'hurt':return B(e.hk||'hurtHi')
   case 'fall':return e.bounced?B('bounce'):e.juggle>=2?B('juggle'):e.vy>3?B('fallUp'):e.vy>-3?B('fallTop'):B('fallDown')
   case 'down':return B('down')
   case 'dead':return B('dead')
   case 'getup':return B('getup')
  }
 }
 let A=n=>animFrame('enemy',n,e.t)
 switch(e.st){
  case 'enter':return A('run')
  case 'idle':return A('idle')
  case 'walk':return abs(e.vx)>e.type.walk*1.1?A('run'):A('walk')
  case 'atk':{let m=EMOVES[e.mvKey];if(e.ph==='wind'){let L=seqLen(m.wind);return frameOf(m.wind,floor(e.pt*L/e.phLen))}return frameOf(e.ph==='act'?m.act:m.rec,e.pt)}
  case 'guard':return A('guard')
  case 'hurt':case 'fall':case 'down':case 'dead':return A('hurt')
  case 'getup':return A('getup')
 }
 return 'N8'
}
function shadow(o){let h=clamp(1-o.y/300,.4,1);oval(o.x-G.cam,GY+o.z,52*h,12*h,'#14102a66');oval(o.x-G.cam,GY+o.z,34*h,8*h,'#0a061a55')}
function drawBG(){
 let s=stageDef(),img=IMG.strip
 if(s.bg.flip){push();scale(-1,1);ctx.drawImage(img,img.width-s.bg.x-G.cam-W,0,W,H,-W,0,W,H);pop()}
 else ctx.drawImage(img,s.bg.x+G.cam,0,W,H,0,0,W,H)
 box(0,0,W,H,s.bg.tint)
 if(G.stage===1)box(0,0,W,300,gradient(0,0,0,300,'#ff8a4a30','#ff8a4a00'))
 if(G.stage===2)box(0,0,W,H,gradient(0,0,0,H,'#0a0f2a55','#0a0f2a10'))
}
function world(){
 push()
 const cf=camFx(),Z=G.zoom||1
 move(cf.sx,cf.sy)
 // 확대: 초점(솔과 상대 사이)을 화면의 같은 자리에 두고 키운다
 if(G.kc){const v=kcCam();move(640,360);scale(v.z,v.z);move(-v.vx,-v.vy)}
 else if(Z>1.001){let fx=G.zfx??640,fy=G.zfy??400,cx=clamp(640,W-(W-fx)*Z,fx*Z),cy=clamp(400,H-(H-fy)*Z,fy*Z);move(cx,cy);scale(Z,Z);move(-fx,-fy)}
 // 공중 콤보 때 카메라가 위로 따라간다 (배경은 덜 움직여 깊이감)
 let cy=G.camY||0
 if(cy>0.5){push();move(0,cy*.45);drawBG();pop();let s=stageDef(),img=IMG.strip;ctx.drawImage(img,s.bg.flip?img.width-s.bg.x-G.cam-W:s.bg.x+G.cam,0,W,3,0,0,W,cy*.45+1);move(0,cy)}
 else drawBG()
 // 예시처럼 배경을 가라앉혀 효과가 돋보이게 + 바닥 빗방울 파문
 box(-W,-H,W*3,H*3,`rgba(14,16,40,${(G.dim??.14).toFixed(3)})`)
 drawLoop('ripples',G.tick%55)
 let p=G.p,list=[p,...G.ents].filter(o=>o.st!=='kc').sort((a,b)=>a.z-b.z||(a===p?1:-1))
 for(let o of list)if(!(o.st==='dead'&&o.t%6<3))shadow(o)
 // 젖은 바닥 반사 (예시처럼 아래로 뒤집어 흐리게)
 for(let o of list){if(o.y>=186||o.st==='down'||o.st==='dead')continue;let a=.157*(1-o.y/186)
  if(o===p)drawSprite('sol','sol',playerFrame(p),p.x,p.z,p.y,p.face,{alpha:a,reflect:1})
  else{let fr=enemyFrame(o);if(fr[0]==='L'&&/^L1[1-3]$/.test(fr))continue;drawSprite(o.sheet,o.meta,fr,o.x,o.z,o.y,o.face,{alpha:a,reflect:1})}}
 // 잔상
 for(let f of G.fx)if(f.k==='trail'){push();ctx.globalCompositeOperation='lighter';drawSprite(f.sheet,f.meta,f.frame,f.x,f.z,f.y,f.face,{alpha:.24*f.t/.18});pop()}
 for(let o of list){
  if(o===p){
   let fr=playerFrame(p),opt={}
   if(p.st==='fall')opt.rot=-clamp(.25+(6-p.vy)*.05,.1,.9)
   if(p.st==='down')opt.down=true
   if(p.inv>0&&['idle','walk','getup'].includes(p.st)&&G.tick%6<3)opt.alpha=.55
   if(p.st==='idle')opt.sy=1+sin(G.tick/14)*.008
   if(p.st==='super'||p.mv==='super'&&p.st==='atk')opt.glow=p.burst?'#ff9a4a':lemon
   drawSprite('sol','sol',fr,p.x,p.z,p.y,p.face,opt)
  }else{
   let e=o,fr=enemyFrame(e),opt={}
   let own=fr[0]==='L'  // 전용 그림은 이미 눕거나 날아가는 자세라 돌리지 않는다
   if(e.st==='fall'&&!own)opt.rot=-clamp(.25+(6-e.vy)*.05,.1,.95)
   if((e.st==='down'||e.st==='dead')&&!own)opt.down=true
   if(e.st==='dead'&&e.t%6<3)continue
   if(e.inv>0&&e.st!=='atk'&&G.tick%6<3)opt.alpha=.5
   if(e.st==='atk'&&e.ph==='wind'&&!e.evaded&&e.phLen-e.pt<=TUNE.counterWin)opt.glow=gold
   if(e.st==='idle'&&e.type.guard&&e.open<=0)opt.sy=1
   drawSprite(e.sheet,e.meta,fr,e.x,e.z,e.y,e.face,opt)
   if(e.type.guard&&e.open>0&&e.st!=='down'&&G.tick%20<12)txt('빈틈!',e.x-G.cam,GY+e.z-262,20,lemon,'center',5)
   if(e.st==='guard'){push();move(e.x-G.cam+e.face*38,GY+e.z-130);ctx.globalAlpha=.55;oval(0,0,18,64,null,ice,4);pop()}
  }
 }
 kcDraw()
 drawFx()
 if(G.debug)debugDraw(list)
 pop()
 // 화면 효과: 집중선·섬광 → 비 → 가장자리 음영 → 타격 섬광
 for(let f of G.fx)if(f.k==='screen')drawSheetFx(f)
 if(G.kc)KC.speedLines(ctx,G.kc.f)
 drawLoop('rain',G.tick%60)
 drawLoop('vignette',0)
 if(cf.light>.002)box(0,0,W,H,`rgba(255,239,208,${min(.5,cf.light).toFixed(3)})`)
}
function drawFx(){
 drawWakes()
 for(let f of G.fx){
  if(f.k==='sheet')drawSheetFx(f)
  else if(f.k==='label'){push();ctx.globalAlpha=clamp(f.t*3,0,1);txt(f.text,f.x-G.cam,f.y,f.size,f.c,'center',7,navy,'Impact');pop()}
 }
}
function debugDraw(list){
 ctx.lineWidth=2
 for(let o of list){
  let hb=hurtWorld(o),sx=-G.cam
  ctx.strokeStyle='#4fd0ff';ctx.strokeRect(hb[0]+sx,GY+o.z-hb[3],hb[1]-hb[0],hb[3]-hb[2])
  path([o.x+sx-8,GY+o.z,o.x+sx+8,GY+o.z],'#fff',2);path([o.x+sx,GY+o.z-TUNE.zr*.0,o.x+sx,GY+o.z-6],'#fff',2)
  // 깊이 판정 띠
  push();ctx.globalAlpha=.25;box(o.x+sx-40,GY+o.z-TUNE.zr*.5,80,TUNE.zr,'#4fd0ff');pop()
  let st=o===G.p?o.st+(o.mv&&(o.st==='atk'||o.st==='aatk')?':'+o.mv:'')+' '+o.t:o.st+(o.ph?':'+o.mvKey+'/'+o.ph:'')+(o.tok?' ★':'')
  txt(st,o.x+sx,GY+o.z+18,13,'#fff','center',3)
 }
 let p=G.p
 if((p.st==='atk'||p.st==='aatk')&&p.mv){let m=MOVES[p.mv];let on=!m.hit||p.t>=m.hit[0]&&p.t<=m.hit[1];let b=boxWorld(p,p.mv==='super'&&p.burst?[-700,700,0,300]:m.box);ctx.strokeStyle=on?'#ff3355':'#ff335555';ctx.strokeRect(b[0]-G.cam,GY+p.z-b[3],b[1]-b[0],b[3]-b[2])}
 for(let e of G.ents)if(e.st==='atk'){let m=EMOVES[e.mvKey],b=boxWorld(e,m.box);ctx.strokeStyle=e.ph==='act'?'#ff3355':'#ffaa3388';ctx.strokeRect(b[0]-G.cam,GY+e.z-b[3],b[1]-b[0],b[3]-b[2])}
 box(10,140,300,74,'#000a',6);txt('디버그 B: 판정  N: 슬로  T: 데이터 편집  G: SP',20,156,13,'#fff','left')
 txt('cam '+round(G.cam)+'  wave '+G.waveIdx+'  적 '+G.ents.length+(G.dslow?'  SLOW':''),20,180,13,'#fff','left')
 txt('파랑 = 맞는 판정  빨강 = 때리는 판정  주황 = 준비 중',20,202,13,'#fff','left')
}

// ── HUD ──
function portrait(i,x,y,w,h){
 let solArt=IMG.solArt,cover=IMG.cover
 if(i===1){
  const sw=solArt.height*(h===425?.351:h===98?.196:.34),sh=sw*h/w
  const sx=clamp(solArt.width*.50-sw/2,0,solArt.width-sw),sy=clamp(solArt.height*(h===425?.19:.12)-sh/2,0,solArt.height-sh)
  ctx.drawImage(solArt,sx,sy,sw,sh,x,y,w,h);return
 }
 const cell=cover.width/3,sw=Math.min(cell-3,cover.height*w/h)*(h===425?.704:h===98?.396:.69),sh=sw*h/w
 let [cx,cy]=[[.593,.107],[.504,.118],[.485,.117]][i]
 const sx=clamp(cell*cx-sw/2,1,cell-sw-1),sy=clamp(cover.height*(h===425?.191:cy)-sh/2,0,cover.height-sh)
 ctx.drawImage(cover,cell*i+sx,sy,sw,sh,x,y,w,h)
}
function cutIn(t){
 let q=clamp(min(t/.095,(.75-t)/.13),0,1)
 push();move(640,281);rot(-.087);scale(1,q)
 box(-820,-124,1640,248,navy)
 box(-820,-116,1640,232,gradient(-640,0,640,0,'#1d3043','#244352','#a14732'),0,cream,5)
 ctx.clip()
 for(let i=0;i<42;i++){let y=i*31%228-114,x=800-((i*69+t*1990)%1830);poly([x,y,x+480,y-4,x+320,y+4],i%2?'#ffed9977':'#27053155')}
 portrait(1,-765+t*130,-119,764,238)
 ctx.transform(1,0,-.14,1,0,0)
 let burst=G.p.burst
 txt(burst?'S U N S E T    /    O V E R D R I V E':'S U N S E T    /    R U S H',257,-63,21,lemon,'center',6)
 txt(burst?'노을 폭쇄권':'노을 연격',257,24,79,cream,'center',15,navy)
 txt(burst?'노을 폭쇄권':'노을 연격',257,19,79,lemon,'center',2,lemon)
 pop()
}
function comboHud(){
 let c=rankColors[G.rank]
 push();move(1143,199);rot(-.077);ctx.transform(1,0,-.12,1,0,0)
 poly([-112,-13,85,-29,109,8,-79,26,-51,5],navy);poly([-109,18,96,-6,76,6,-64,24],c)
 push();scale(1+G.rankPop*.44);txt(ranks[G.rank],0,-24,87,c,'center',12,navy,'Impact');txt(ranks[G.rank],0,-24,87,c,'center',2,cream,'Impact');pop()
 txt(G.hits,-3,53,54,cream,'right',8,navy,'Impact');txt('HIT',6,59,32,c,'left',6,navy,'Impact');if(G.lastNm)txt(G.lastNm,0,80,17,cream,'center',5,navy,'Impact')
 box(-85,92,170,8,navy,4);box(-83,94,166*clamp(G.comboT/110,0,1),4,c,4)
 pop()
}
function bar(x,y,w,h,v,c,bgc='#574264'){box(x,y,w,h,bgc,4);box(x,y,w*clamp(v,0,1),h,c,4)}
function hud(){
 let p=G.p
 box(0,0,W,127,gradient(0,0,0,127,'#1817319c','#18173100'))
 box(51,29,357,78,'#111c27ed',16,navy,3)
 push();oval(74,68,48,48,lemon,navy,5);ctx.clip();portrait(1,25,19,98,98);pop();oval(74,68,48,48,null,navy,4)
 txt('솔',130,45,19,'#fff','left',.7,'#fff');txt('0'+(G.stage+1)+'  '+chapters[G.stage],160,46,15,lemon,'left');txt(ceil(p.hp)+' / '+p.max,392,46,16,'#fff','right')
 bar(128,61,264,17,p.hp/p.max,gradient(128,0,392,0,'#61a29b','#a0d7bc'))
 bar(128,84,264,11,p.sp/100,p.sp>=100?lemon:mint)
 txt(p.sp>=100?(G.rank>=4?'Z+X  노을 폭쇄권!':'Z+X  필살기'):'SP  '+floor(p.sp)+'%',136,123,17,p.sp>=100?lemon:mint,'left',5)
 txt(p.cd>0?'회피 대기':'회피 가능',387,123,17,p.cd>0?'#bbb':'white','right',5)
 txt(String(round(G.score)).padStart(7,'0'),1058,48,34,cream,'right',5,navy,'Impact')
 // 보스 체력 / 마지막으로 때린 적
 let bosses=G.ents.filter(e=>e.type.boss)
 bosses.forEach((b,i)=>{let y=650-i*42;box(330,y,620,30,navy,10);bar(336,y+5,608,20,b.hp/b.maxhp,hot,'#3a2238');txt(b.type.name+(b.type.guard?'  ·  가드':b.type.armor?'  ·  공격 중 아머':''),346,y+15,16,'#fff','left',4)})
 let f=G.lastFoe
 if(f&&G.lastFoeT>0&&!f.type.boss&&G.ents.includes(f)){box(860,80,330,40,'#111c27d8',8);txt(f.type.name,875,100,17,'#fff','left',3);bar(990,92,186,14,f.hp/f.maxhp,hot,'#3a2238')}
 if(G.hits>1||G.rank>0)comboHud()
 // 카운터 안내
 if(p.cd<=0&&['idle','walk','run','atk','brake'].includes(p.st)&&G.ents.some(e=>inWindow(e)&&sign(e.x-p.x)===p.face)){
  let x=clamp(p.x-G.cam,100,1180),y=max(150,GY+p.z-p.y-280)
  box(x-90,y-18,180,36,navy,10,lemon,3);txt((p.face>0?'←←':'→→')+'  카운터',x,y,20,lemon)
 }
 if(G.training>0){box(337,147,606,71,'#0a162bf2',6,lemon,2);txt('지금!   '+(p.face>0?'←  ←':'→  →')+'   뒤로 두 번',640,172,25,lemon);prose('금색 테두리가 빛날 때 백스텝하면 자동으로 반격해.',640,200,17,paper,'center')}
 if(G.go>0&&G.go%40<26){push();move(1120+sin(G.tick/6)*8,330);for(let i=0;i<2;i++){path([i*34,-38,38+i*34,0,i*34,38],navy,20);path([i*34,-38,38+i*34,0,i*34,38],lemon,12)}pop();txt('GO',1150,268,40,lemon,'center',8,navy,'Impact')}
 if(G.sayT>0||G.intro>0){
  let t=G.sayT>0?G.say:'0'+(G.stage+1)+'  /  '+chapters[G.stage]
  push();move(640,229);ctx.transform(1,0,-.13,1,0,0);box(-300,-36,600,72,gradient(-300,0,300,0,'#150e2c00',navy,navy,navy,'#150e2c00'));txt(t,0,1,40,lemon,'center',2,lemon);pop()
 }
 let keysHelp=[['← ↑ ↓ →','이동'],['Z','펀치'],['X','킥'],['C','점프'],['→→','대시'],['←←','백스텝'],['Z+X','필살'],['H','조작법']]
 box(0,684,1280,36,gradient(0,684,0,720,'#130d3300','#130d33da'))
 let x=70;for(let [k,t] of keysHelp){let w=k.length>5?86:k.length>1?50:28;box(x,690,w,24,cream,5);txt(k,x+w/2,702,15,navy);txt(t,x+w+8,702,15,'white','left',3);x+=w+86}
 if(G.cutin>0)cutIn((46-G.cutin)/60)
}
const ceil=Math.ceil

// ── 효과 팩 (Tempest FX: 사용자 제공 시트·효과음) ──
const FXM={"hit-jab":{"w":179,"h":159,"cols":4,"frames":18,"pivotX":76,"pivotY":81,"scale":1,"blend":"lighter","screen":false},"hit-hook-l":{"w":211,"h":258,"cols":5,"frames":19,"pivotX":98,"pivotY":121,"scale":1,"blend":"lighter","screen":false},"hit-hook-r":{"w":253,"h":229,"cols":4,"frames":20,"pivotX":102,"pivotY":104,"scale":1,"blend":"lighter","screen":false},"hit-side":{"w":373,"h":276,"cols":4,"frames":22,"pivotX":184,"pivotY":134,"scale":1,"blend":"lighter","screen":false},"hit-spin":{"w":312,"h":337,"cols":5,"frames":22,"pivotX":135,"pivotY":163,"scale":1,"blend":"lighter","screen":false},"hit-launch":{"w":384,"h":332,"cols":5,"frames":22,"pivotX":170,"pivotY":178,"scale":1,"blend":"lighter","screen":false},"hit-axe":{"w":390,"h":436,"cols":5,"frames":25,"pivotX":213,"pivotY":191,"scale":1,"blend":"lighter","screen":false},"hit-ground":{"w":643,"h":207,"cols":3,"frames":26,"pivotX":376,"pivotY":119,"scale":1,"blend":"lighter","screen":false},"splash-01":{"w":204,"h":58,"cols":3,"frames":28,"pivotX":102,"pivotY":32,"scale":1,"blend":"source-over","screen":false},"splash-02":{"w":174,"h":53,"cols":3,"frames":28,"pivotX":87,"pivotY":27,"scale":1,"blend":"source-over","screen":false},"splash-04":{"w":318,"h":71,"cols":3,"frames":28,"pivotX":159,"pivotY":45,"scale":1,"blend":"source-over","screen":false},"splash-05":{"w":533,"h":102,"cols":2,"frames":28,"pivotX":279,"pivotY":76,"scale":1,"blend":"source-over","screen":false},"splash-06":{"w":362,"h":80,"cols":3,"frames":28,"pivotX":181,"pivotY":54,"scale":1,"blend":"source-over","screen":false},"splash-09":{"w":432,"h":83,"cols":2,"frames":28,"pivotX":216,"pivotY":57,"scale":1,"blend":"source-over","screen":false},"splash-10":{"w":938,"h":136,"cols":2,"frames":28,"pivotX":470,"pivotY":108,"scale":1,"blend":"source-over","screen":false},"splash-11":{"w":314,"h":72,"cols":3,"frames":28,"pivotX":157,"pivotY":46,"scale":1,"blend":"source-over","screen":false},"dash-lines":{"w":730,"h":216,"cols":3,"frames":21,"pivotX":362,"pivotY":210,"scale":1,"blend":"lighter","screen":false},"speed-1":{"w":640,"h":360,"cols":3,"frames":15,"pivotX":320,"pivotY":180,"scale":0.5,"blend":"source-over","screen":true},"speed-2":{"w":640,"h":360,"cols":3,"frames":15,"pivotX":320,"pivotY":180,"scale":0.5,"blend":"source-over","screen":true},"speed-3":{"w":512,"h":288,"cols":4,"frames":31,"pivotX":256,"pivotY":144,"scale":0.4,"blend":"source-over","screen":true},"rain":{"w":512,"h":288,"cols":6,"frames":60,"pivotX":256,"pivotY":144,"scale":0.4,"blend":"source-over","screen":true},"ripples":{"w":512,"h":288,"cols":6,"frames":55,"pivotX":256,"pivotY":144,"scale":0.4,"blend":"source-over","screen":true},"vignette":{"w":640,"h":360,"cols":1,"frames":1,"pivotX":320,"pivotY":180,"scale":0.5,"blend":"source-over","screen":true},"flash":{"w":64,"h":36,"cols":3,"frames":13,"pivotX":32,"pivotY":18,"scale":0.05,"blend":"source-over","screen":true}}
const FXI={},SFXB={},SFXL={}
for(const id in FXM){const im=new Image();im.src='img/fx/'+id+'.webp';FXI[id]=im}
const HITFX={jab:'hit-jab',jab2:'hit-jab',jab3:'hit-jab',k1:'hit-jab',k2:'hit-jab',k3:'hit-jab',aknee:'hit-jab',lhook:'hit-hook-l',rhook:'hit-hook-r',k5:'hit-hook-r',dpunch:'hit-hook-r',rush:'hit-hook-r',k4:'hit-side',sk:'hit-side',dkick:'hit-side',akick:'hit-side',k6:'hit-spin',dspin:'hit-spin',spin:'hit-spin',super:'hit-spin',launch:'hit-launch',upper:'hit-launch',aaxe:'hit-axe',axe:'hit-axe'}
const SWING={jab:'swing-jab',jab2:'swing-jab',jab3:'swing-jab',k1:'swing-jab',k2:'swing-jab',k3:'swing-jab',lhook:'swing-hook-l',rhook:'swing-hook-r',k5:'swing-hook-r',upper:'swing-hook-r',k4:'swing-side',sk:'swing-side',k6:'swing-spin',dspin:'swing-spin',spin:'swing-spin',launch:'swing-launch',axe:'swing-axe',aaxe:'swing-axe',dpunch:'swing-hook-r'}
// 효과음: 사용자 제공 '솔 연속 발차기' 영상의 소리를 타격별로 잘라 쓴다 (kick0~7, swing0~6)
const HITSND={jab:'kick0',jab2:'kick0',jab3:'kick0',k1:'kick0',k2:'kick0',k3:'kick0',lhook:'kick1',k4:'kick1',sk:'kick1',dkick:'kick1',akick:'kick5',rhook:'kick2',k5:'kick2',dpunch:'kick2',rush:'kick2',upper:'kick2',k6:'kick3',dspin:'kick3',spin:'kick3',super:'kick3',launch:'kick4',aknee:'kick4',aaxe:'kick6',axe:'kick6'}
for(const k in SWING)SWING[k]=null
Object.assign(SWING,{jab:'swing0',jab2:'swing0',jab3:'swing0',k1:'swing0',k2:'swing0',k3:'swing0',lhook:'swing1',k4:'swing1',sk:'swing1',rhook:'swing2',k5:'swing2',upper:'swing2',dpunch:'swing2',k6:'swing3',dspin:'swing3',spin:'swing3',launch:'swing4',aaxe:'swing6',axe:'swing6'})
// 화면 집중선: 큰 기술에서만
const FOCUS={sk:'speed-1',dspin:'speed-2',launch:'speed-2',aaxe:'speed-3',super:'speed-3'}
function sfx(id,v=.8){
 if(!ac||muted)return
 const b=SFXB[id]
 if(b){const s=ac.createBufferSource(),g=ac.createGain();g.gain.value=v;s.buffer=b;s.connect(g);g.connect(ac.destination);s.start();return}
 if(SFXL[id])return
 SFXL[id]=1;fetch('snd/'+id+'.mp3').then(r=>r.arrayBuffer()).then(a=>ac.decodeAudioData(a)).then(d=>{SFXB[id]=d}).catch(()=>{})
}
let sfxPre=0
function sfxPreload(){if(!ac||sfxPre)return;sfxPre=1;for(const id of ['kick0','kick1','kick2','kick3','kick4','kick5','kick6','kick7','swing0','swing1','swing2','swing3','swing4','swing5','swing6','dash','leap','step','splash'])if(!SFXL[id]){SFXL[id]=1;fetch('snd/'+id+'.mp3').then(r=>r.arrayBuffer()).then(a=>ac.decodeAudioData(a)).then(d=>{SFXB[id]=d}).catch(()=>{})}}
// 월드 효과: x는 월드 좌표, y는 화면 세로 좌표(땅 기준). s = 크기 (원본은 확대 카메라 기준이라 줄여 쓴다)
function fxAt(id,x,y,face=1,s=.78){const e=FXM[id];if(!e)return;G.fx.push({k:'sheet',id,x,y,face,s,t:e.frames/60,T:e.frames/60})}
function fxScreen(id){const e=FXM[id];if(!e)return;G.fx.push({k:'screen',id,t:e.frames/60,T:e.frames/60})}
function sheetFrame(f){return min(FXM[f.id].frames-1,floor((f.T-f.t)*60))}
function drawSheetFx(f){
 const e=FXM[f.id],im=FXI[f.id];if(!im.complete||!im.naturalWidth)return
 const n=sheetFrame(f),sx=(n%e.cols)*e.w,sy=floor(n/e.cols)*e.h
 push();ctx.globalCompositeOperation=e.blend
 if(f.k==='screen'){const k=1/e.scale;ctx.drawImage(im,sx,sy,e.w,e.h,640-e.w*k/2,360-e.h*k/2,e.w*k,e.h*k)}
 else{move(f.x-G.cam,f.y);scale(f.face*f.s,f.s);ctx.drawImage(im,sx,sy,e.w,e.h,-e.pivotX,-e.pivotY,e.w,e.h)}
 pop()
}
// 예시(7연타)의 세기: 흔들림·섬광·궤적 굵기
const HITR={jab:.69,jab2:.69,jab3:.69,k1:.69,k2:.69,k3:.69,aknee:.8,lhook:.82,rhook:.95,k5:.95,dpunch:.95,rush:1.1,k4:1.26,sk:1.26,dkick:1.26,akick:1.1,k6:1.19,dspin:1.19,spin:1.19,super:1.4,launch:1.26,upper:1.26,aaxe:1.61,axe:1.61,ground:1.75}
const TRW={p:10,lhook:17,rhook:19,k4:17,sk:17,k5:19,k6:31,dspin:31,spin:31,launch:29,upper:22,aaxe:34,axe:34}
const FXS=.75  // 원본 효과 크기 대비 (솔 키 비율)
function fxBeat(r){(G.beats||(G.beats=[])).push({t:G.tick,r});G.lastBeat=G.tick;G.beatR=r}
function fxHit(key,hx,hy,dir,big){
 fxAt(HITFX[key]||(big?'hit-hook-r':'hit-jab'),hx,hy,dir,FXS)
 sfx(HITSND[key]||(big?'kick2':'kick0'),.95)
 fxBeat(HITR[key]||(big?1.1:.7))
 if(FOCUS[key])fxScreen(FOCUS[key])
 if(key==='aaxe'||key==='axe')fxScreen('flash')
}
// 카메라 연출: 예시의 흔들림(감쇠 진동)·섬광·배경 어둡기
function camFx(){
 let sx=0,sy=0,light=0,now=G.tick
 if(G.beats){G.beats=G.beats.filter(b=>now-b.t<=19)
  for(const b of G.beats){const d=now-b.t,amp=6*b.r*b.r*Math.exp(-d*.225);sx+=cos(d*2.44)*amp;sy+=sin(d*1.84+.6)*amp*.64;light+=.075*b.r*Math.exp(-d*.44)}}
 if(G.shake>0){sx+=cos(now*2.44)*G.shake*.7;sy+=sin(now*1.84)*G.shake*.45}
 if(G.kc){const c=KC.camera(G.kc.f);sx+=c.shakeX;sy+=c.shakeY;light+=c.light}
 return {sx,sy,light}
}
function updCam(){
 const p=G.p;if(!p)return
 if(G.kc){G.dim=KC.camera(G.kc.f).dim;return}
 // 예시처럼 싸울 때는 카메라가 바짝 다가간다
 let since=G.lastBeat===undefined?999:G.tick-G.lastBeat,air=p.y>50,fight=since<75
 let z=1;if(fight)z=air?1.4:1.55;if(since<16)z+=.05*(G.beatR||1)*(1-since/16)
 G.zoom=(G.zoom||1)+(z-(G.zoom||1))*(z>(G.zoom||1)?.12:.035)
 let e=G.lastFoe&&!G.lastFoe.gone?G.lastFoe:null,wx=e&&fight?(p.x+e.x)/2:p.x+p.face*90,wy=e&&fight?(p.y+e.y)/2:p.y
 let fx=clamp(wx-G.cam,220,1060),fy=clamp(GY+(e&&fight?(p.z+e.z)/2:p.z)-wy-120,200,600)
 G.zfx=G.zfx===undefined?fx:G.zfx+(fx-G.zfx)*.12;G.zfy=G.zfy===undefined?fy:G.zfy+(fy-G.zfy)*.12
 let d=air&&fight?.42:fight?.24:.14;G.dim=G.dim===undefined||isNaN(G.dim)?.14:G.dim+(d-G.dim)*.06
}
function drawLoop(id,n){const e=FXM[id],im=FXI[id];if(!im.complete||!im.naturalWidth)return;const k=1/e.scale,sx=(n%e.cols)*e.w,sy=floor(n/e.cols)*e.h;ctx.drawImage(im,sx,sy,e.w,e.h,0,0,e.w*k,e.h*k)}
// 휘두르기 궤적: 예시와 같은 5겹 리본(분홍 그림자·분홍·흰 날·하늘색 날·연분홍) + 반짝이, lighter 합성
function drawWakes(){
 let T=G.p.trail;if(!T||T.length<2)return
 let Q=T.map(q=>[q.x-G.cam,GY+q.z-q.h,q.age]),P=[]
 for(let i=0;i<Q.length-1;i++){let a=Q[max(i-1,0)],b=Q[i],c=Q[i+1],d=Q[min(i+2,Q.length-1)]
  for(let s=0;s<6;s++){let u=s/6,u2=u*u,u3=u2*u,cr=k=>.5*(2*b[k]+(-a[k]+c[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u2+(-a[k]+3*b[k]-3*c[k]+d[k])*u3)
   P.push([cr(0),cr(1),b[2]+(c[2]-b[2])*u])}}
 P.push(Q[Q.length-1]);let n=P.length;if(n<3)return
 let w=(T[T.length-1].w||12)*FXS,head=P[n-1][2],fade=Math.pow(max(0,1-head/10),1.35)
 const pt=(i,off)=>{let p=P[i],q=P[min(i+1,n-1)],o=P[max(i-1,0)],dx=q[0]-o[0],dy=q[1]-o[1],d=Math.hypot(dx,dy)||1;return [p[0]-dy/d*off,p[1]+dx/d*off]}
 push();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=fade
 for(const [o,b,col] of [[0,1,'#f42d5d4a'],[-.28,.5,'#fe646f9d'],[-.57,.09,'#fffdefff'],[.68,.06,'#94f8ffff'],[-.98,.03,'#ffbdcfee']]){
  let L=[],R=[]
  for(let i=0;i<n;i++){let a=i/(n-1),life=max(0,1-P[i][2]/10),r=b*w*Math.pow(a,.64)*(1.2-a*.62)*life
   L.push(...pt(i,o*w+r));R.unshift(...pt(i,o*w-r))}
  poly(L.concat(R),col)
 }
 for(let j=0;j<19;j++){let h=Math.sin(j*127.1+375.21)*43758.5453,u=h-floor(h),h2=Math.sin(j*311.7+12.9)*43758.5453,v=h2-floor(h2)
  let i=floor(u*(n-1)),q=pt(i,(v-.5)*w*3),r=.4+v*1.7;oval(q[0],q[1],r,r,'#fffbc9')}
 pop()
}
// 효과음은 잔향을 빼고 나눠 둔 소리라, 예시처럼 공통 잔향을 다시 건다
let RVB=null
function reverb(){if(RVB||!ac)return RVB;const n=ac.sampleRate*1.1|0,b=ac.createBuffer(2,n,ac.sampleRate)
 for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2)}
 const cv=ac.createConvolver(),g=ac.createGain();cv.buffer=b;g.gain.value=.32;cv.connect(g);g.connect(ac.destination);RVB=cv;return RVB}

// 발차기 팩 연속기 (로우킥 → 옆차기 → 하이킥 → 돌려차기 → 날아무릎 → 공중 회전차기 → 공중 마무리)
Object.assign(TRW,{k1:12,k2:17,k3:22,k4:31,k5:15,k6:27,k7:31})
Object.assign(HITR,{k1:.78,k2:.89,k3:1,k4:1.23,k5:1.06,k6:1.27,k7:1.49})
Object.assign(HITSND,{k1:'kick0',k2:'kick1',k3:'kick2',k4:'kick3',k5:'kick4',k6:'kick5',k7:'kick6'})
Object.assign(SWING,{k1:'swing0',k2:'swing1',k3:'swing2',k4:'swing3',k5:'swing4',k6:'swing5',k7:'swing6'})
Object.assign(FOCUS,{k4:'speed-1',k6:'speed-2',k7:'speed-3'})
Object.assign(HITFX,{k1:'hit-jab',k2:'hit-hook-l',k3:'hit-hook-r',k4:'hit-spin',k5:'hit-launch',k6:'hit-side',k7:'hit-axe'})

// ── 솔 연속 발차기 연출 (사용자 제공 Sol-Kicks 팩의 fight.js를 그대로 옮김) ──
// 원본 좌표계(지면 y=600, 솔 시작 x=486)에서 그린 뒤, 게임 월드의 시작점에 맞춰 축소·반전해 붙인다.
const KC=(()=>{
const floor=600,SC=.685
const {PI,sin,cos,exp,sqrt,abs,max,min}=Math,tau=2*PI,sat=v=>max(0,min(1,v)),mix=(a,b,t)=>a+(b-a)*t,soft=x=>x*x*(3-2*x),rand=i=>{let x=sin(i*127.1+375.21)*43758.5453;return x-Math.floor(x)}
function track(f,keys){let j=1;while(j<keys.length&&keys[j][0]<f)j++;if(j===keys.length)return keys[j-1][1];const [a,x]=keys[j-1],[b,y,m]=keys[j],u=sat((f-a)/(b-a));return mix(x,y,m==='in'?u*u:m==='out'?1-(1-u)**2:m==='lin'?u:soft(u))}
const choreography=[]
function play(k,j,ts){ts.forEach((t,i)=>choreography.push([t,k,j+i]))}
play('Side',0,[0,12,15]);play('Chain',0,[18,22,24]);play('Chain',1,[29]);play('Chain',3,[31,35,38]);play('Chain',4,[43]);play('Chain',6,[45,49,52,56,61]);play('Side',8,[64,66,68]);play('Spin',1,[70,73,76,79,82,90,92,94,96,99]);play('Sky',14,[102]);play('Sky',0,[105,109,112]);play('Air',0,[116,121,129,133,138,142,150,157,159,165,174,179]);play('Sky',12,[185,192,198,202]);play('Side',0,[206])
const lunaKeys=[[0,0],[18,1],[26,5],[33,4],[38,5],[41,6],[45,5],[47,4],[49,1],[55,2],[60,3],[69,6],[74,5],[79,1],[84,2],[89,3],[95,6],[102,5],[108,4],[115,1],[121,5],[125,6],[131,7],[140,8],[148,7],[156,8],[166,7],[174,8],[180,9],[193,13],[197,12],[203,13],[220,12],[228,14],[237,15],[246,4],[250,1],[255,0]]
function cel(seq,f){let i=seq.length-1;while(i>0&&seq[i][0]>f)i--;return seq[i]}
function sol(f){const [,k,j]=cel(choreography,f)
 let x=track(f,[[0,486],[11,486],[16,508],[64,508],[70,530],[76,560],[82,580],[91,580],[100,630],[108,649],[116,689,'lin'],[121,742,'out'],[127,742],[142,826,'lin'],[148,826],[155,847],[159,886,"lin"],[166,895,'out'],[173,895],[186,1020,'out'],[201,1048]])
 if(k==='Chain')x=471
 let h=track(f,[[0,0],[114,0],[121,71,"lin"],[127,71],[142,165,'out'],[148,165],[155,164],[159,183],[165,188],[172,188],[179,103,'in'],[185,0,'lin']])
 return {x,h,k,j}}
function luna(f){let j=cel(lunaKeys,f)[1]
 let x=track(f,[[0,664],[27,664],[35,672],[41,672],[51,643],[54,643],[76,738,'out'],[86,738],[108,861,'out'],[124,861],[142,943,'out'],[148,943],[159,1070,'out'],[172,1070],[193,1392,'lin'],[209,1497,'out'],[228,1497],[249,1452]])
 let h=track(f,[[0,0],[125,0],[142,67,'out'],[149,67],[159,92,'out'],[172,92],[179,111,'out'],[180,195],[193,0,'in'],[197,17,'out'],[202,0,'in']])
 return {x,h,k:'Luna',j}}
const beats=[[24,618,49,.39,.78,'LOW KICK',6],[38,640,199,-.09,.89,'SIDE KICK',7],[52,615,278,-.57,1,'HIGH KICK',8],[82,720,263,-.37,1.23,'SPIN KICK',12],[121,825,203,-.91,1.06,'FLYING KNEE',9],[142,979,304,-.23,1.27,'AIR SPIN',13],[159,1053,267,.15,1.49,'AIR FINISH',19],[193,1392,16,1.56,1.41,'IMPACT',0]]
function view(f){
 let x=track(f,[[0,568],[52,570],[84,642],[115,762],[143,873],[160,960],[172,1000],[194,1191],[211,1252]])
 let y=track(f,[[0,435],[24,450],[47,431],[82,430],[103,446],[128,390],[142,348],[161,349],[173,355],[192,442],[218,425]])
 let z=track(f,[[0,1.31],[24,1.44],[52,1.53],[71,1.36],[83,1.5],[111,1.27],[123,1.42],[144,1.5],[162,1.58],[173,1.55],[193,1.17],[219,1.24],[266,1.22]])
 return {x,y,z}}
function camera(f){let shakeX=0,shakeY=0,light=0
 for(let [t,x,h,a,r] of beats){let d=f-t;if(d<0||d>19)continue;let amp=6*r*r*exp(-d*.225);shakeX+=cos(d*2.44)*amp;shakeY+=sin(d*1.84+.6)*amp*.64;light+=.075*r*exp(-d*.44)}
 return {shakeX,shakeY,light,dim:.12+.36*soft(sat((f-116)/30))*soft(sat((207-f)/21))}}
// 원본 render()에서 배경·HUD를 뺀 장면: 그림자·반사·물보라·잔상·루나·궤적·솔·불꽃
function scene(c,art,f,lunaArt){
 const S=sol(f),L=luna(f)
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 function oval(x,y,w,h,color){c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=color;c.fill()}
 function polygon(p,color){c.fillStyle=color;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()}
 function ray(x,y,a,len,w,color){let dx=cos(a),dy=sin(a);polygon([x,y,x+dx*len*.28-dy*w,y+dy*len*.28+dx*w,x+dx*len,y+dy*len,x+dx*len*.22+dy*w,y+dy*len*.22-dx*w],color)}
 function halo(x,y,r,color){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');box(x-r,y-r,r*2,r*2,g)}
 function arc(x,y,w,h,start,len,lw,color,rot=0){c.strokeStyle=color;c.lineWidth=lw;c.beginPath();c.ellipse(x,y,w,h,rot,start,start+len);c.stroke()}
 function body({x,h,k,j},alpha=1,reflect=false){const im=k==='Luna'?lunaArt:art[k];if(!im||!im.naturalWidth&&!im.width)return
  c.save();c.translate(x,floor+(reflect?h:-h));c.scale(k==='Luna'?-1:1,reflect?-.47:1);c.globalAlpha=alpha
  c.drawImage(im,448*(j%4),384*(j>>2),448,384,-224,-352,448,384);c.restore()}
 function shadow(p){const w=p.k==='Luna'&&[12,13,14].includes(p.j)?150:95
  c.save();c.globalAlpha=1-p.h/345;oval(p.x,600,w*1.25,14,'#0c0a253d');oval(p.x,601,w*.85,9,'#190f2d57');c.restore()
  if(p.h<186)body(p,.157*(1-p.h/186),true)}
 shadow(L);shadow(S)
 if((f>132&&f<143)||(f>153&&f<160)){c.save();c.globalCompositeOperation='lighter';for(let i=2;i>0;i--)body(sol(f-i*2),i===1?.12:.055);c.restore()}
 for(let [t,x,size,side] of [[16,474,.48,-1],[24,614,.64,1],[68,554,.49,-1],[78,543,.6,-1],[95,795,.9,1],[111,606,1.3,-1],[185,1032,1.2,0],[193,1390,2,0],[200,1450,.94,1]]){
  let d=f-t;if(d<0||d>28)continue
  c.save();c.globalAlpha=(1-d/28)**1.7
  arc(x,601,(8+7*d)*size,2+d*.64,0,tau,2.5,'#fffaf6de');arc(x,601,(9+5*d)*size,1+d*.46,.1,3,1,'#b5eaffde')
  for(let i=0;i<48*size;i++){let q=rand(i+t),vx=(side||((i%2)*2-1))*(1+rand(i+435)*8)*size,vy=(2+q*7)*sqrt(size),y=600-d*vy+.4*d*d
   if(y<602)ray(x+vx*d,y,Math.atan2(vy-.8*d,-vx),(1+rand(i+25)*12)*size,rand(i)*2+.4,i%3?'#fcfdffed':'#9ddeff')}
  c.restore()}
 body(L)
 wakes()
 body(S)
 beats.forEach((b,i)=>impact(b,i))
 function wakes(){
  const curves=[[24,5,8,524,135,590,88,631,38,12],[38,5,8,502,165,576,202,651,204,17],[52,5,10,515,160,640,210,628,285,22],[82,5,12,537,79,687,114,726,277,31],[121,7,10,700,116,789,160,825,209,15],[142,6,13,739,248,887,357,988,303,27],[159,6,14,850,320,973,293,1068,268,31]]
  c.save();c.globalCompositeOperation='lighter'
  curves.forEach(([time,pre,post,x0,h0,x1,h1,x2,h2,w],i)=>{let d=f-time;if(d< -pre||d>=post)return
   let end=sat((d+pre)/pre),start=sat(d/post)**1.7
   let point=(u,off)=>{let v=1-u,dx=mix(x1-x0,x2-x1,u),dy=mix(h0-h1,h1-h2,u),len=Math.hypot(dx,dy);return [v*v*x0+2*v*u*x1+u*u*x2-dy/len*off,600-(v*v*h0+2*v*u*h1+u*u*h2)+dx/len*off]}
   c.globalAlpha=(1-sat(d/post))**1.35
   for(let [o,b,col] of [[0,1,'#f42d5d4a'],[-.28,.5,'#fe646f9d'],[-.57,.09,'#fffdefff'],[.68,.06,'#94f8ffff'],[-.98,.03,'#ffbdcfee']]){let p=[],q=[]
    for(let l=0;l<=24;l++){let a=l/24,u=mix(start,end,a),r=b*w*a**.64*(1.2-a*.62);p.push(...point(u,o*w+r));q.unshift(...point(u,o*w-r))}
    polygon(p.concat(q),col)}
   for(let j=0;j<19;j++){let p=point(mix(start,end,rand(j+5)),(rand(j+9)-.5)*w*3),r=.4+rand(j)*1.7;oval(...p,r,r,'#fffbc9')}})
  c.restore()}
 function impact([t,x,h,a,size],i){let d=f-t,M=13+size*7;if(d<0||d>=M)return
  let u=d/M,p=1-(1-u)**3,floorHit=i===7
  c.save();c.translate(x,600-h);c.scale(size,size);if(floorHit)c.scale(1.22,.46)
  c.globalCompositeOperation='lighter';c.globalAlpha=(1-u)**2
  halo(0,0,68+p*35,i===6?'#3acaff8e':'#ff641c8b');c.rotate(a)
  for(let j=0;j<35;j++){let seed=j*3+107*i,angle=(rand(seed)-.5)*(j%3===0?6.28:1.76)+(j%5===0?PI:0);if(floorHit)angle=PI*rand(seed)-PI-a
   let r=(14+rand(seed+1)*124)*(.17+.83*p),len=(6+rand(seed+2)*63)*(1-u*.9),X=cos(angle)*r,Y=sin(angle)*r+d*d*.062
   ray(X,Y,angle,len,rand(j)*2.6+.44,['#fc8e34','#ffdad2','#a8f4ff','#ffca59'][j%4]);if(j%2===0)oval(X,Y,1.55,1.55,'#ffe589')}
  let R=13+86*p;arc(0,0,R*.53,R,-1.35,2.8,2.7*(1-u),'#fff4ce');arc(0,0,R*.56,R*1.07,1.75,2.45,.9,'#ffe1ab')
  if(d<8){c.scale(.72,.72);c.globalAlpha=.86*(1-d/8)**2
   for(let j=0;j<13;j++){let b=tau*j/13+.14*rand(j),w=3+rand(j+24)*6;ray(-4,0,b,(42+rand(j+7)*50)*(1+u),w,j%3===0?'#95eafa':'#ffbe56');ray(-4,0,b,38+rand(j+7)*29,w*.42,'#fffaff')}
   ray(-39,0,0,181,4,'#fff7bd');halo(0,0,43,'#ffffff')}
  c.restore()}
}
// 화면 집중선 (원본 그대로, 화면 좌표)
function speedLines(c,f){let speed=max(sat((10-abs(f-89))/9)*.68,sat((12-abs(f-141))/11)*.72,sat((25-abs(f-174))/14));if(speed<=0)return
 c.save();c.globalAlpha=speed
 for(let i=0;i<97;i++){let a=rand(i+27)*tau,s=1.45-rand(i+251)*.51-(f*.031+rand(i))%1*.17,x=640*cos(a),y=380*sin(a),A=Math.atan2(y,x),len=90+rand(i)*330,w=.7+rand(i+17)*2,X=640+x*s,Y=360+y*s,dx=cos(A),dy=sin(A)
  c.fillStyle=i%2?'#fff7e58f':'#ffa79650';c.beginPath();c.moveTo(X,Y);c.lineTo(X+dx*len*.28-dy*w,Y+dy*len*.28+dx*w);c.lineTo(X+dx*len,Y+dy*len);c.lineTo(X+dx*len*.22+dy*w,Y+dy*len*.22-dx*w);c.closePath();c.fill()}
 c.restore()}
return {SC,sol,luna,view,camera,scene,speedLines,beats}
})()
const KART={side:art('img/kick/side.webp'),chain:art('img/kick/chain.webp'),spin:art('img/kick/spin.webp'),sky:art('img/kick/sky.webp'),air:art('img/kick/air.webp'),luna:art('img/kick/luna.webp')}
const KSEG=[31,45,64,102,129,150,206]
// 원본 좌표 → 게임 월드
function kcMap(k,x,h){return {x:k.ax+k.face*(x-486)*KC.SC,y:h*KC.SC}}
function kcTry(){
 const p=G.p;if(p.y>0)return false
 let best=null
 for(const e of G.ents){if(e.meta!=='luna'||e.inv>0||!['idle','walk','atk','hurt','guard'].includes(e.st))continue
  const dx=e.x-p.x;if(abs(e.z-p.z)>34||abs(dx)<40||abs(dx)>215)continue
  if(sign(dx)!==p.face&&abs(dx)>120)continue
  if(!best||abs(dx)<abs(best.x-p.x))best=e}
 if(!best)return false
 const face=sign(best.x-p.x)||p.face;p.face=face
 G.kc={f:12,e:best,ax:p.x,az:p.z,face,seg:0,want:false}
 setSt(p,'kc');p.mv=null;p.trail=[];setSt(best,'kc');best.z=p.z;best.face=-face;best.ph=null
 sfx('swing0',.6)
 return true
}
function kcEnd(final){
 const k=G.kc,p=G.p,e=k.e;G.kc=null
 G.zoom=k.lastZ||1.5;G.zfx=k.lastVX;G.zfy=k.lastVY;G.lastBeat=G.tick
 if(p.y>1){setSt(p,'jump');p.vy=0;p.kicked=true;p.knees=2}else{p.y=0;setSt(p,'idle')}
 p.inv=max(p.inv,12)
 if(G.ents.includes(e)){
  if(final){e.y=0;setSt(e,'down');e.t=8}
  else if(e.y>1){setSt(e,'fall');e.vy=0;e.vx=k.face*2;e.juggle=3}
  else{setSt(e,'hurt');e.stun=26;e.hk='hurtHi'}
 }
}
function kcTick(){
 const k=G.kc,p=G.p,e=k.e
 if(took('KeyX'))k.want=true
 k.f++
 const f=k.f
 // 타격·소리
 KC.beats.forEach(([t,x,h,a,r,nm,dmg],i)=>{
  if(i<7&&f===t-(i<3?7:12))sfx('swing'+i,.6)
  if(f===t){if(i<7){e.hp-=dmg;e.flash=0;countHit('k'+(i+1),dmg);G.score+=0;sfx('kick'+i,.95);if(e.hp<=0&&!e.koMarked){e.koMarked=true;G.score+=e.type.score}}else sfx('kick7',1)
   G.lastBeat=G.tick;G.beatR=r}
 })
 // 위치: 원본 궤적 그대로
 const S=KC.sol(f),L=KC.luna(f),sp=kcMap(k,S.k==='Chain'?486:S.x,S.h),lp=kcMap(k,L.x,L.h)
 p.x=sp.x;p.y=sp.y;p.z=k.az;p.vx=p.vy=p.vz=0;p.face=k.face;p.inv=max(p.inv,4)
 e.x=lp.x;e.y=lp.y;e.z=k.az;e.vx=e.vy=0;e.face=-k.face
 // 구간 끝: 다음 X 입력이 있으면 이어 가고, 없으면 여기서 멈춘다
 if(f>=KSEG[k.seg]){
  if(k.seg>=KSEG.length-1){kcEnd(true);return}
  if(k.want){k.seg++;k.want=false}else{kcEnd(false);return}
 }
}
// 그리기: 월드 변환 안에서 원본 좌표계로
function kcDraw(){
 const k=G.kc;if(!k)return
 push();move(k.ax-G.cam,GY+k.az);scale(k.face*KC.SC,KC.SC);move(-486,-600)
 const art={Side:KART.side,Chain:KART.chain,Spin:KART.spin,Sky:KART.sky,Air:KART.air}
 KC.scene(ctx,art,k.f,k.e.sheet==='g2'?(KART.lunaG2||(KART.luna.complete&&KART.luna.naturalWidth?KART.lunaG2=recolor(KART.luna,.12,[.6,.35,.45,.2]):KART.luna)):KART.luna)
 pop()
}
// 카메라: 원본 view(f)를 게임 화면 좌표로
function kcCam(){
 const k=G.kc,V=KC.view(k.f),z=V.z/KC.SC
 let vx=k.ax-G.cam+k.face*(V.x-486)*KC.SC,vy=GY+k.az-(600-V.y)*KC.SC
 vx=clamp(vx,640/z,W-640/z);vy=clamp(vy,360/z,H-360/z)
 k.lastZ=z;k.lastVX=vx;k.lastVY=vy
 return {z,vx,vy,cam:KC.camera(k.f)}
}
// ───────────────────────── 이야기 · 메뉴 (데모의 장면을 그대로 옮김) ─────────────────────────
let buttons=[],pointer={x:-1,y:-1},time=0,age=0,page=0,choices=[],sel=0
const script=[
 ['past','작년 3월  ·  새 학기','솔','내 책이 또 옥상에 버려져 있었다.','반으로 돌아가면 다들 내 젖은 꼴을 보고 웃겠지.'],
 ['past','작년 4월  ·  전학생','솔','그때 네가 전학을 왔다. 초등학생 때처럼 딸기우유를 내밀면서.','“야, 솔. 오늘부터 같이 집에 가자.”'],
 ['rain','작년 6월  ·  장례식이 끝난 날','솔','나를 감싸다 그 애들 표적이 된 네가, 끝내 돌아오지 못했다.','그날 옥상으로 불려 간 건 원래 나였다는 걸, 뒤늦게 알았다.'],
 ['meet','그날 저녁  ·  옥상','낯선 여자','“어이, 학생. 그렇게 앉아 있으면 감기밖에 더 걸려?”','“그 주먹에 힘은 잔뜩 들어갔는데, 쓸 줄은 알고?”'],
 ['meet','그날 저녁  ·  옥상','솔','“……그럼 가르쳐 주세요. 다신 가만히 서 있고 싶지 않아요.”','그 여자가 피식 웃었다. “새벽 다섯 시에 운동장으로 와. 늦으면 1분에 열 바퀴다.”'],
 ['now','1년 후  ·  오후 6시 12분','솔','새벽 다섯 시를 꼬박 일 년. 스승님은 아직도 내 발이 느리단다.','오늘, 모르는 번호로 사진 한 장이 왔다.'],
 ['phone','발신자 미상  ·  첨부 사진 1장','문자 메시지','「네 친구가 마지막으로 남긴 사진이야.」','「원본이 필요하면 지금 옥상으로 와. 혼자.」'],
 ['sonnet','옥상 입구  ·  소네트','소네트','“안경 벗으니까 못 알아보겠네, 솔.”','“그 폰은 루나한테 있어. 정말 가져갈 거면 나부터 넘어 봐.”'],
 ['luna','옥상 서편  ·  루나','루나','“그 사진, 누가 너한테 보냈어?”','“……됐다. 먼저 네가 그 애가 남긴 걸 지킬 수 있는지 보자.”'],
 ['pair','옥상 출입문  ·  마지막 시험','소네트','“일 대 일은 여기까지. 그날 옥상엔 여럿이 있었거든.”','“이번엔 우리 둘을 지나가 봐.”'],
 ['luna','오후 6시 26분  ·  돌아온 휴대폰','루나','“가져가. 사진은 확대해서 봐. 유리창에 비친 사람.”','“그 사람, 네가 아는 얼굴이지?”'],
 ['meet','1년 전  ·  사진 속 반사된 모습','솔','붉은 우산. 저 코트. 틀림없다.','네가 마지막 사진을 찍던 그 순간, 스승님도 옥상에 있었다.'],
 ['rain','오후 6시 27분  ·  수신 전화','스승님','“……봤냐?”','“그럼 내려와. 오늘은 내가 얘기할 차례네.”']
]
function cue(n){page=n;age=0;go('scene');nextNote=0;beat=0;beep(n===6||n===12?922:490,638,.16,.04,'sine')}
function advance(){if(page===7)beginStage(0);else if(page===8)beginStage(1);else if(page===9)beginStage(2);else if(page===12)finish('win');else cue(page+1)}
function skip(){if(page<=7)beginStage(0);else if(page===8)beginStage(1);else if(page===9)beginStage(2);else finish('win')}
function startStory(){narrative=true;newRun();cue(0)}
function startBattle(){narrative=false;newRun();beginStage(0)}
function home(){go('title');age=0;beat=0;nextNote=0}
function clearStage(){
 let p=G.p;G.score+=1000*(G.stage+1)+round(p.hp*5)
 if(G.stage===2){if(narrative)cue(10);else finish('win');return}
 sel=0
 choices=G.stage===0?[
  ['연쇄 타격','킥 연타 마지막 뒤돌려차기 피해 +10','날려 보낸 적이 부딪친 적에게 2배 피해',()=>{p.sk.link=10;p.sk.bowl=2}],
  ['번개 스텝','회피 대기 절반, 대시·달리기 +15%','모든 공격력 +15%',()=>{p.sk.fast=1;p.atk+=.15}]]:[
  ['집중','즉시 SP 100 충전','공격으로 얻는 SP 2배',()=>{p.sp=100;p.sk.charge=1}],
  ['끈기','최대 체력 +20, 체력 전부 회복','완벽 회피 시 체력 8 회복',()=>{p.max+=20;p.hp=p.max;p.sk.vamp=8}]]
 go('up');sound('ok')
}
function pick(i){
 choices[i][3]();let p=G.p;p.hp=min(p.max,p.hp+25)
 let next=G.stage+1
 if(narrative)cue(7+next);else beginStage(next)
}
function finish(m){record=max(round(G.score),record);try{localStorage.afterRain_belt_01=record}catch{}go(m);if(m==='win')sound('ok');else beep(295,45,.7,.18)}
function pause(){if(mode==='game')go('pause');else if(mode==='pause')go('game')}
function help(){returnMode=mode;go('help')}
function full(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{})}
function mute(){muted=!muted;beep(620,760)}

function back(offset){
 ctx.drawImage(IMG.strip,0,0,1800,720,-offset-12,-8,1824,736)
 for(let i=1;i<60;i++){let x=(i*431-time*70%1310+1310)%1310,y=(i*137+time*(398+i%7*30))%730;path([x,y,x-2,y+11],'#f1f7ff35',1)}
}
function rainlines(density=100){for(let i=0;i<density;i++){let x=(i*309-time*105%1360+1360)%1360,y=(i*113+time*(720+i%6*61))%792;path([x,y,x-3,y+17+i%15],'#cfe8ff30',1)}}
function ui(x,y,w,h,fn){buttons.push([x,y,w,h,fn]);return over(x,y,w,h)}
function over(x,y,w,h){return pointer.x>=x&&pointer.x<x+w&&pointer.y>=y&&pointer.y<y+h}
function btn(x,y,w,h,t,fn,primary=true,sz=24){
 let on=ui(x,y,w,h,fn)
 push();move(x,y-(on?4:0));ctx.transform(1,0,-.12,1,6,0)
 box(0,6,w,h,navy,12,navy,4);box(0,0,w,h,on?'#fff':primary?lemon:'#20313a',12,primary?navy:cream,3)
 txt(t,w/2,h/2,sz,on||primary?navy:cream,'center',1,on||primary?navy:cream);pop()
}
function control(x,y,w,t,fn,accent=false){
 let hover=ui(x,y,w,54,fn)
 push();move(x,y);ctx.transform(1,0,-.09,1,3,0)
 box(0,0,w,54,hover?cream:accent?lemon:'#15242eec',3,accent?lemon:'#829497',1.4)
 txt(t,w/2,26,21,hover||accent?navy:cream,'center',.65,hover||accent?navy:cream);pop()
}
function topIcons(){
 const icons=[['audio',mute],['full',full]];if(mode==='game')icons.unshift(['pause',pause])
 icons.forEach(([name,fn],i)=>{
  const x=1230-(icons.length-i-1)*58,y=48;let on=ui(x-23,y-23,46,46,fn)
  push();move(x,y);box(-22,-22,44,44,on?hot:'#14232bdb',12,'#fffa',1.7)
  if(name==='full')for(let a of [-1,1])for(let b of [-1,1])path([a*4,b*10,a*10,b*10,a*10,b*4],cream,3)
  if(name==='pause')for(let a of [-1,1])box(a*5-2.5,-9,5,18,cream,1)
  if(name==='audio'){poly([-12,-4,-7,-4,-1,-10,-1,10,-7,4,-12,4],cream);if(muted){path([4,-5,12,5],cream,2);path([4,5,12,-5],cream,2)}else for(let r of [6,11]){ctx.beginPath();ctx.arc(-1,0,r,-.77,.77);fill(null,cream,2.5)}}
  pop()})
}
function title(){
 back(112);box(0,0,W,H,'#08172577')
 ctx.drawImage(IMG.solArt,0,0,887,850,493,0,794,760)
 box(0,0,1280,720,gradient(0,0,1250,0,'#09172ae0','#0b192cfb','#0c1a2eff','#122139aa','#11203900','#13203900'))
 box(0,0,1280,720,gradient(0,0,0,720,'#0a192200','#09183200','#0b1324dc'))
 rainlines(64)
 spaced('AFTER  RAIN',87,127,21,rose,9);box(85,163,48,3,rose)
 push();ctx.shadowColor='#081522cc';ctx.shadowBlur=15;prose('비가 그친 뒤',74,249,91,paper,'left',900,'Batang');pop()
 spaced('01',86,349,22,rose,2);path([131,349,188,349],'#e9a6ae',1.5);prose('옥상에 남은 사진',207,347,25,paper,'left',700)
 let o=ui(84,446,416,67,startStory);box(84,446,416,67,o?paper:rose,4);txt('이야기 시작',111,478,24,navy,'left');small('ENTER',407,480,navy,14,'center');txt('›',472,476,35,navy)
 control(85,528,214,'바로 전투  X',startBattle);control(316,528,184,'조작법  H',help)
 spaced('BELT ACTION  PROTOTYPE',88,640,13,'#a7bfce',4)
 prose('키보드가 반응하지 않으면 화면을 한 번 클릭하세요',88,668,15,'#a7bfce');if(record)small('최고 점수  '+record,88,694,'#a7bfce',13)
 topIcons()
}
function scene(){
 const [key,where,speaker,l1,l2]=script[page],{friend,year,meet,cover}=IMG
 let w=year.width/2
 if(page===1)ctx.drawImage(friend,0,0,W,H)
 else if(page===11){ctx.drawImage(meet,658,0,1008,567,0,0,1280,720);box(0,0,W,H,'#10173148');poly([960,0,1130,0,660,720,490,720],'#d2faff16');poly([1170,0,1200,0,730,720,700,720],'#d2faff1a');rainlines(70)}
 else if(['meet','rain'].includes(key)){let z=max(1280/meet.width,720/meet.height)*(key==='rain'?1.28:1),a=z*meet.width,b=z*meet.height;ctx.drawImage(meet,(1280-a)*.41,(720-b)*.42,a,b);if(key==='rain'){box(0,0,W,H,'#0c152bbd');rainlines(175)}else rainlines(57)}
 else{
  back(page<5?0:365);box(0,0,W,H,'#04102755')
  if(key==='past'||key==='now'){let old=key==='past',s=old?760:770;ctx.drawImage(year,old?2:w+1,0,w-4,(w-4)*720/s,260,0,s,720);box(0,0,1280,720,gradient(0,0,1280,0,'#091627f8','#132038ee','#1b294200','#132038e0','#091627fa'));if(old)rainlines(169)}
  if(key==='sonnet'||key==='luna'||key==='pair'){let i=key==='luna'?0:2;if(key==='pair'){portrait(0,0,0,639,720);portrait(2,641,0,639,720);box(639,0,2,720,ice)}else{portrait(i,350,0,645,728);box(0,0,1280,720,gradient(0,0,1280,0,'#0f1a2aed','#141f34dd','#141f3400','#141f34e6','#0f1a2aed'))}}
  if(key==='phone'){box(398,55,484,690,'#0d1725',36,'#acbaca',3);box(571,70,138,11,'#29384a',7);small('18:12',442,113,cream);ctx.drawImage(IMG.strip,1800*.707,720*.18,1800*.293,720*.431,423,145,434,248);box(423,410,434,48,'#263646',9);small('IMG_0617.JPG',452,435,ice);txt('미리보기',823,435,17,paper,'right')}
 }
 box(0,0,W,125,gradient(0,0,0,125,'#061427cc','#05131a00'));box(0,399,W,321,gradient(0,399,0,720,'#06132100','#081523ed','#050e1aff'))
 prose(where,64,47,21,paper,'left',700)
 let col=speaker==='솔'?rose:speaker==='소네트'?lemon:ice
 box(67,526,4,41,col);txt(speaker,89,546,26,col,'left');prose(l1,68,601,25);prose(l2,68,644,25)
 ui(0,90,1280,630,advance);small('ENTER',1152,658,cream,16,'center');poly([1200,653,1214,653,1207,663+sin(time*5)*3],rose)
 control(1035,23,186,page<10?'전투로 건너뛰기':'건너뛰기',skip)
 if(age<.25)box(0,0,W,H,'rgba(5,13,22,'+(.8*(1-age/.25))+')')
}
function upgrades(){
 ctx.drawImage(IMG.meet,0,0,W,H);box(0,0,W,H,gradient(0,0,1280,0,'#061224f7','#061224ee','#0a192acc','#0b162344'))
 small('AFTER  RAIN     /     0'+(G.stage+1)+'    CLEAR',71,66,ice,17)
 txt('스승의 가르침',66,140,46,paper,'left')
 prose(G.stage===0?'“주먹만 뻗지 말고 발을 써. 발은 공짜잖냐.”':'“둘이 덤빌 땐 말이야, 먼저 지치는 쪽이 져.”',68,209,24,rose,'left',700)
 for(let i=0;i<2;i++){
  let y=270+i*134,hover=ui(70,y,634,112,()=>pick(i)),active=sel===i,[t,d,e]=choices[i]
  box(70,y,634,112,active?'#1f3547f5':'#0e2032ed',6,hover?paper:active?rose:'#577080',active?3:1.5)
  box(93,y+31,48,49,active?rose:ice,4);txt(i+1,117,y+55,24,navy);txt(t,163,y+56,26,paper,'left')
  prose(d,365,y+38,18,paper,'left',600);prose(e,365,y+74,18,ice,'left',700)
 }
 prose('체력 25 회복   ·   기술 하나를 골라 다음 구역으로 이동',70,566,19,paper)
 prose('↑ ↓  선택      Enter  확정      /      1, 2  바로 선택',70,650,17,ice)
}
function result(win){
 back(273);box(0,0,W,H,'#071528b9')
 ctx.drawImage(IMG.solArt,0,0,887,1216,710,0,570,782)
 box(0,0,W,H,gradient(0,0,W,0,'#091326ed','#0b1c32fa','#0b1c32e0','#0b1c3200','#0b1c3200'))
 spaced(win?'CHAPTER   01   /   CLEAR':'RETRY   /   0'+(G.stage+1),78,83,17,rose)
 txt(win?'옥상에 남은 사진':'다시 일어설 시간',75,156,48,paper,'left')
 prose(win?(narrative?'“선생님, 그날 옥상에서 뭘 보셨어요?”':'세 구역을 모두 통과했어.'):'금색 테두리가 보일 때 뒤로 두 번 눌러 봐. 둘러싸이면 Z+X 회오리 차기.',79,224,21,ice)
 let data=[['점수',round(G.score)],['최고 기록',record],['최대 콤보',G.best+' HIT'],['퍼펙트 카운터',G.perfect+' 회'],['최고 등급',ranks[G.peak]],['전투 시간',floor(G.elapsed)+' 초']]
 data.forEach(([k,v],i)=>{let x=81+(i%2)*335,y=313+floor(i/2)*76;prose(k,x,y,19,'#c9daea');txt(v,x+285,y,26,paper,'right');path([x,y+32,x+285,y+32],'#577a9277',1)})
 control(78,575,302,win?'다시 플레이':'이 구역에서 재도전',win?(narrative?startStory:startBattle):restart,true)
 control(399,575,238,'처음으로',home)
 small('ENTER',83,658,ice,14)
}
function panel(w,h,title,sub){box(0,0,W,H,'#0a121aba');box(640-w/2,367-h/2,w,h,navy,29,navy,7);box(640-w/2,360-h/2,w,h,'#1e2b36',29,'#ffefda',3);txt(title,640,421-h/2,40,lemon,'center',2,lemon);txt(sub,640,474-h/2,21,'#dce6ec')}
function overlay(){
 if(mode==='help'){
  panel(960,650,'조작법','금색 테두리가 빛나면 뒤로 두 번: 퍼펙트 카운터')
  let rows=[['방향키','이동 (위아래로 깊이를 맞춰야 맞는다)'],['Z  펀치','잽 잽 잽 → 레프트 훅 → 라이트 훅 (5연타)  /  ↑+Z 어퍼컷(적중 후 C로 공중 추격)'],['X  킥','약 약 약 → 옆차기 → 상단차기 → 뒤돌려차기 (6연타)  /  ↓+X 내려찍기 (쓰러진 적은 무적, 붙어 있으면 기상 반격)'],['C  점프','공중 Z 무릎 2번  /  공중 X 날아차기'],['→→  대시','누르고 있으면 달리기  /  달리며 Z 돌진 펀치, X 대시 날아차기'],['←←  백스텝','무적 회피. 금색 테두리 때 = 자동 반격  /  ↑↑ ↓↓ 옆 회피'],['Z + X','SP 100: 필살기 (S 등급 이상 노을 폭쇄권)  /  아니면 회오리 차기(체력 소모)'],['Esc  M  F','일시정지  /  소리  /  전체 화면']]
  rows.forEach(([k,t],i)=>{let y=200+i*48;box(205,y-17,170,34,'#354755',7);txt(k,290,y,18,lemon);txt(t,395,y,18,'#fff','left')})
  txt('추천 콤보   Z×5 펀치 연타   /   X×6 킥 연타   /   쓰러진 적에게서는 떨어지기',640,598,17,mint)
  btn(513,623,254,50,'돌아가기',()=>go(returnMode))
 }else if(mode==='pause'){
  panel(500,480,'일시 정지','솔   /   '+chapters[G.stage])
  btn(482,292,316,60,'계속하기',pause);btn(482,377,316,60,'조작법',help,false);btn(482,462,316,60,'처음으로',home,false)
 }
}
function draw(){
 buttons=[];ctx.lineJoin=ctx.lineCap='round'
 if(mode==='title'||mode==='help'&&returnMode==='title')title()
 else if(mode==='scene')scene()
 else if(mode==='up')upgrades()
 else if(mode==='win'||mode==='lose')result(mode==='win')
 else{world();hud();topIcons()}
 if(mode==='help'||mode==='pause'){buttons=[];overlay()}
 cv.style.cursor=buttons.some(b=>over(...b))?'pointer':'default'
}

// ── 키 입력 ──
function press(k){unlock()
 if(k==='KeyM'){mute();return}
 if(k==='KeyF'){full();return}
 if(k==='KeyT'&&(mode==='game'||mode==='pause'||mode==='title')){openEditor();return}
 if(mode==='title'){if(k==='Enter'||k==='KeyZ'||k==='Space')startStory();else if(k==='KeyX')startBattle();else if(k==='KeyH')help();return}
 if(mode==='scene'){if(k==='Escape')skip();else if(['Enter','KeyZ','Space','ArrowRight'].includes(k))advance();else if(k==='ArrowLeft'&&((page>0&&page<=7)||page>10))cue(page-1);return}
 if(mode==='win'||mode==='lose'){if(k==='Escape')home();if(k==='Enter'||k==='Space')mode==='lose'?restart():(narrative?startStory():startBattle());return}
 if(mode==='help'){if(['Escape','KeyH','Enter','Space'].includes(k))go(returnMode);return}
 if(k==='KeyH'&&['pause','game'].includes(mode)){help();return}
 if(k==='Escape'||k==='KeyP'){pause();return}
 if(mode==='up'){if(k==='ArrowUp'||k==='ArrowDown')sel=1-sel;if(k==='Digit1'||k==='Digit2')pick(+k.slice(-1)-1);else if(k==='Enter'||k==='Space'||k==='KeyZ')pick(sel);return}
 if(k==='Enter'||k==='Space'){if(mode==='pause')pause();return}
 if(mode!=='game')return
 if(k==='KeyB'){G.debug=!G.debug;return}
 if(k==='KeyN'){G.dslow=!G.dslow;return}
 if(k==='KeyG'&&G.debug){G.p.sp=100;return}
 keys[k]=true;gameKey(k)
}
function release(k){delete keys[k]}
const editor=$('#editor'),edtext=$('#edtext')
function openEditor(){
 if(editor.style.display==='flex'){closeEditor();return}
 if(mode==='game')go('pause')
 edtext.value=fmtData(DATA)
 editor.style.display='flex';$('#edmsg').textContent=''
}
function fmtData(v,ind=''){
 if(Array.isArray(v)||!v||typeof v!=='object')return JSON.stringify(v)
 let flat=Object.values(v).every(x=>Array.isArray(x)||typeof x!=='object'||x===null)
 if(flat&&ind.length>1)return JSON.stringify(v)
 return '{\n'+Object.keys(v).map(k=>ind+' '+JSON.stringify(k)+': '+fmtData(v[k],ind+' ')).join(',\n')+'\n'+ind+'}'
}
function closeEditor(){editor.style.display='none';cv.focus()}
$('#edclose').onclick=closeEditor
$('#edapply').onclick=()=>{try{let o=JSON.parse(edtext.value);for(let k in DATA_DEFAULT)if(o[k])DATA[k]=o[k];rebindData();localStorage.setItem('afterrain-belt-data',JSON.stringify({v:DATA_VERSION,data:DATA}));$('#edmsg').textContent='적용했어요.'}catch(e){$('#edmsg').textContent='JSON 오류: '+e.message}}
$('#edreset').onclick=()=>{DATA=JSON.parse(JSON.stringify(DATA_DEFAULT));rebindData();localStorage.removeItem('afterrain-belt-data');edtext.value=fmtData(DATA);$('#edmsg').textContent='기본값으로 되돌렸어요.'}
addEventListener('keydown',e=>{
 if(editor.style.display==='flex'){if(e.code==='Escape')closeEditor();return}
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(/^(Arrow|Key|Digit|Enter|Space|Escape)/.test(e.code))e.preventDefault()
 if(!e.repeat)press(e.code)})
addEventListener('keyup',e=>release(e.code))
addEventListener('blur',()=>{for(let k in keys)delete keys[k];if(mode==='game')pause()})
function point(e){let b=cv.getBoundingClientRect();pointer={x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height}}
cv.onpointermove=point;cv.onpointerdown=e=>{unlock();cv.focus();point(e);let b=buttons.find(b=>over(...b));if(b)b[4]()}

// ── 루프: 고정 60틱 ──
let prev=0,acc=0
function clock(ts){
 let dt=min(.1,(ts-prev)/1000);prev=ts;time+=dt;age+=dt
 acc+=dt*(G.dslow&&mode==='game'?.25:1)
 let n=0;if(G.manual)acc=0;while(acc>=1/60&&n<6){tick();acc-=1/60;n++}
 if(n>=6)acc=0
 draw();requestAnimationFrame(clock)
}
Promise.all(Object.values(IMG).map(im=>im.decode())).then(()=>{prepareSheets();$('#loading').remove();requestAnimationFrame(t=>{prev=t;clock(t)})}).catch(e=>{$('#loading').textContent='이미지를 불러오지 못했어요.';console.error(e)})
// 자동 테스트용
window.__G=G
window.__T={manual(v){G.manual=v},down(k){press(k)},up(k){release(k)},step(n=1){for(let i=0;i<n;i++)tick();draw()},spawn(t,side,z){spawn(t,side,z)},set(o){Object.assign(G.p,o)}}

// ── 터치 조작 (폰/태블릿): 반투명 조이스틱 + 버튼. 터치하면 나타난다 ──
;(function(){
 const css=`#tc{position:fixed;inset:0;pointer-events:none;z-index:4;display:none;touch-action:none}
#tc.on{display:block}
#tc .stick{position:absolute;left:max(18px,3vw);bottom:max(18px,4vh);width:min(34vmin,190px);aspect-ratio:1;border-radius:50%;background:#ffffff1c;border:2px solid #ffffff55;pointer-events:auto;touch-action:none}
#tc .knob{position:absolute;left:50%;top:50%;width:42%;aspect-ratio:1;margin:-21% 0 0 -21%;border-radius:50%;background:#ffffff40;border:2px solid #ffffff88;}
#tc .pad{position:absolute;right:max(14px,2.5vw);bottom:max(14px,3.5vh);width:min(46vmin,260px);aspect-ratio:1;pointer-events:none}
#tc .b{position:absolute;width:31%;aspect-ratio:1;border-radius:50%;background:#ffffff1e;border:2px solid #ffffff66;color:#fff;font:700 clamp(11px,2.6vmin,16px)/1.1 "Malgun Gothic","Apple SD Gothic Neo",sans-serif;display:grid;place-items:center;text-align:center;text-shadow:0 1px 3px #000a;pointer-events:auto;touch-action:none}
#tc .b.s{width:23%;font-size:clamp(10px,2.1vmin,13px)}
#tc .b.down{background:#ffca8566;border-color:#ffca85}
#tc .top{position:absolute;top:max(8px,1.5vh);left:50%;transform:translateX(-50%);display:flex;gap:8px;pointer-events:auto}
#tc .top .b{position:static;width:auto;aspect-ratio:auto;border-radius:16px;padding:5px 12px}`
 const st=document.createElement('style');st.textContent=css;document.head.appendChild(st)
 const tc=document.createElement('div');tc.id='tc'
 // 버튼 배치: [라벨, 동작, 왼쪽%, 위%, 작은지]
 const B=[['펀치','Z',4,62],['킥','X',36,40],['점프','C',68,18],['필살\nZ+X','ZX',68,62,1],['대시','DASH',6,30,1],['백스텝','BACK',40,82,1],['내려\n찍기','AXE',38,6,1]]
 tc.innerHTML=`<div class=stick><div class=knob></div></div><div class=pad>${B.map((b,i)=>`<div class="b${b[4]?' s':''}" data-i=${i} style="left:${b[2]}%;top:${b[3]}%">${b[0].replace('\n','<br>')}</div>`).join('')}</div>`
 document.body.appendChild(tc)
 const show=()=>tc.classList.add('on')
 addEventListener('touchstart',show,{passive:true})
 // 폰 브라우저의 두 번 탭 확대, 핀치 확대, 길게 눌러 메뉴, 스크롤을 게임 화면에서는 막는다 (편집 창은 제외)
 const game=e=>!e.target.closest||!e.target.closest('#editor')
 for(const ev of ['touchstart','touchmove','touchend'])document.addEventListener(ev,e=>{if(game(e)&&e.cancelable)e.preventDefault()},{passive:false})
 for(const ev of ['gesturestart','gesturechange','gestureend','dblclick'])document.addEventListener(ev,e=>{if(game(e))e.preventDefault()},{passive:false})
 document.addEventListener('contextmenu',e=>{if(game(e))e.preventDefault()})
 if(matchMedia('(pointer:coarse)').matches)show()
 // 조이스틱: 방향키를 누르고 떼는 것으로 바꾼다. 중앙으로 놓았다 다시 밀면 키를 두 번 누른 것과 같아 대시/백스텝도 된다
 const stick=tc.querySelector('.stick'),knob=tc.querySelector('.knob'),held=new Set()
 let sid=null
 function setDir(want){
  for(const k of [...held])if(!want.has(k)){held.delete(k);release(k)}
  for(const k of want)if(!held.has(k)){held.add(k);press(k)}
 }
 function move(e){
  const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,R=r.width/2
  let dx=(e.clientX-cx)/R,dy=(e.clientY-cy)/R,d=Math.hypot(dx,dy)
  if(d>1){dx/=d;dy/=d}
  knob.style.transform=`translate(${dx*R*.62}px,${dy*R*.62}px)`
  const want=new Set()
  if(d>.32){
   const a=Math.atan2(dy,dx),s=Math.PI/8
   if(Math.abs(a)<3*s)want.add('ArrowRight');if(Math.abs(a)>5*s)want.add('ArrowLeft')
   if(a>s&&a<7*s)want.add('ArrowDown');if(a<-s&&a>-7*s)want.add('ArrowUp')
  }
  setDir(want)
 }
 function end(e){if(e.pointerId!==sid)return;sid=null;knob.style.transform='';setDir(new Set())}
 stick.addEventListener('pointerdown',e=>{e.preventDefault();unlock();sid=e.pointerId;stick.setPointerCapture(sid);move(e)})
 stick.addEventListener('pointermove',e=>{if(e.pointerId===sid)move(e)})
 stick.addEventListener('pointerup',end);stick.addEventListener('pointercancel',end)
 // 방향을 두 번 톡톡 (대시 = 보는 쪽, 백스텝 = 반대쪽). 조이스틱으로 그 방향을 잡고 있으면 그대로 달리기
 function tap2(k){press(k);release(k);press(k);if(!held.has(k))setTimeout(()=>{if(!held.has(k))release(k)},60)}
 const act={Z:['KeyZ'],X:['KeyX'],C:['KeyC'],ZX:['KeyZ','KeyX']}
 tc.querySelectorAll('.b').forEach(el=>{
  const b=B[el.dataset.i],k=el.dataset.k
  const down=e=>{e.preventDefault();unlock();el.classList.add('down');el.setPointerCapture?.(e.pointerId)
   if(k){press(k);release(k);return}
   const f=(G.p&&G.p.face)||1
   if(b[1]==='DASH')tap2(f>0?'ArrowRight':'ArrowLeft')
   else if(b[1]==='BACK')tap2(f>0?'ArrowLeft':'ArrowRight')
   else if(b[1]==='AXE'){keys.ArrowDown=true;press('KeyX');setTimeout(()=>{if(!held.has('ArrowDown'))delete keys.ArrowDown},120)}
   else for(const c of act[b[1]])press(c)}
  const up=e=>{el.classList.remove('down');if(!k&&act[b[1]])for(const c of act[b[1]])release(c)}
  el.addEventListener('pointerdown',down);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)
 })
 tc.addEventListener('contextmenu',e=>e.preventDefault())
 window.__touch=tc
})()
