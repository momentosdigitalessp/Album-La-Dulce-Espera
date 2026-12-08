(()=>{
const $=id=>document.getElementById(id),host=$('book'),frame=$('bookFrame');
const total=15,spacer=total+1,last=spacer+1;
let motionTimer, gestureActive=false, pageTurning=false;
function motionHold(){clearTimeout(motionTimer);frame.classList.remove('is-floating');}
function motionResume(){clearTimeout(motionTimer);if(!gestureActive&&!pageTurning)motionTimer=setTimeout(()=>{if(!gestureActive&&!pageTurning)frame.classList.add('is-floating')},650);}

const path=n=>`assets/${String(n).padStart(2,'0')}.webp`;
const singleView=()=>matchMedia('(orientation: portrait) and (max-width: 900px)').matches || innerWidth<480;
function setLayout(){document.body.classList.toggle('single-view',singleView());document.body.classList.toggle('compact-landscape',matchMedia('(orientation: landscape) and (max-height: 560px)').matches);}
function fit(){motionHold();setLayout();const slot=$('bookSlot'),count=singleView()?1:2;const height=Math.max(80,Math.floor(Math.min(slot.clientHeight-4, (slot.clientWidth-12)*1.5/count, 820)));const w=Math.floor(height*2/3)*count;frame.style.width=w+'px';frame.style.height=height+'px';motionResume();}
fit();
const make=n=>{
  const p=document.createElement('div');
  p.dataset.page=String(n);
  p.className='book-page '+(n===0?'book-cover':n===last?'book-back':n===spacer?'book-spacer':'book-photo');
  if(n===0){
    p.dataset.density='hard';
    p.innerHTML=`<div class="art cover-art"><div class="cover-photo"><img src="${path(1)}" alt="Fotografía de portada de maternidad"></div><div class="cover-overlay"><span class="ornament">✦</span><h2>La dulce espera</h2><h3>Álbum fotográfico de maternidad</h3><div class="cover-bottom"><span></span><span class="baby-icon">🤍</span></div></div></div>`;
  }else if(n===last){
    p.dataset.density='hard';
    p.innerHTML=`<div class="art back-art studio-back"><div class="studio-border" aria-hidden="true"></div><div class="studio-corner tl" aria-hidden="true">✧</div><div class="studio-corner tr" aria-hidden="true">✧</div><div class="studio-corner bl" aria-hidden="true">✧</div><div class="studio-corner br" aria-hidden="true">✧</div><div class="studio-thanks"><span class="studio-star" aria-hidden="true">✦</span><small>GRACIAS POR SER PARTE DE ESTA HISTORIA</small><strong>La dulce espera</strong><p>Hay recuerdos que el tiempo nunca borra.<br>Este es uno de ellos.</p></div><div class="studio-rule" aria-hidden="true"><span>✧</span></div><div class="studio-signature"><span class="studio-credit">UNA CREACIÓN DE</span><div class="studio-emblem" aria-hidden="true"><svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="studioGold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e6cf9a"/><stop offset=".42" stop-color="#a48043"/><stop offset=".72" stop-color="#d2b478"/><stop offset="1" stop-color="#99713a"/></linearGradient></defs><path d="M16 28 Q16 22 22 22 H98 Q104 22 104 28 V76 Q104 82 98 82 H22 Q16 82 16 76Z" fill="#fffaf0" fill-opacity=".38" stroke="url(#studioGold)" stroke-width="2.1"/><path d="M18 25 60 57 102 25 M18 79 48 49 M102 79 72 49" fill="none" stroke="url(#studioGold)" stroke-width="1.6" stroke-linejoin="round"/><circle cx="60" cy="57" r="17" fill="#bc985c" stroke="#f9e7bd" stroke-width="2"/><circle cx="60" cy="57" r="13.2" fill="none" stroke="#f6e4b9" stroke-width=".7"/><text x="60" y="62" font-family="Georgia,serif" font-size="14" font-style="italic" text-anchor="middle" fill="#fffaf0">SP</text><path d="M60 4 63 12 71 15 63 18 60 26 57 18 49 15 57 12Z" fill="url(#studioGold)"/></svg></div><div class="studio-wordmark">Momentos<br>Digitales <i>SP</i></div><div class="studio-slogan">Creamos recuerdos,<br>celebramos momentos.</div><div class="studio-small">DISEÑADO CON AMOR</div></div></div>`;
  }else if(n===spacer){
    p.setAttribute('aria-hidden','true');
    p.innerHTML=`<div class="art"><span class="photo-outline"></span></div>`;
  }else{
    p.innerHTML=`<div class="art photo-art vertical"><img class="photo-main" src="${path(n)}" alt="Fotografía ${n} del álbum" draggable="false"><span class="photo-outline"></span></div>`;
  }
  return p;
};
let ctx,album=null,current=0,busy=false,serial=0;
function unlock(){try{ctx??=new (window.AudioContext||window.webkitAudioContext)();ctx.resume()}catch(e){}}
function paper(){try{if(!ctx)return;const b=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.35),ctx.sampleRate),a=b.getChannelData(0);let smooth=0;for(let i=0;i<a.length;i++){smooth=.42*smooth+.58*(Math.random()*2-1);a[i]=smooth*Math.sin(Math.PI*i/a.length)**1.2}const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=1300;g.gain.value=.045;s.connect(f).connect(g).connect(ctx.destination);s.start()}catch(e){}}
function syncMusicUi(){const a=$('soundtrack');$('musicLabel').textContent=a.paused?'Activar música':'Pausar música';$('music').setAttribute('aria-pressed',String(!a.paused))}
let autoMusicStarted=false;async function startMusic(force=false){const a=$('soundtrack');try{a.volume=.33;if(a.paused||force){await a.play();autoMusicStarted=true;syncMusicUi();}}catch(e){syncMusicUi()}}
function status(){const n=album?album.getCurrentPageIndex():(singleView()?current:groups()[gi()][0]);const one=album?album.getOrientation()==='portrait':singleView();const end=n>=last;const count=Math.min(n+(n>0&&!one&&n<total?1:0),total);const f=String(n).padStart(2,'0');$('pageLabel').textContent=n===0?'PORTADA':end?'CONTRAPORTADA':(one||n===total)?`FOTO ${f}`:`FOTOS ${f}–${String(Math.min(n+1,total)).padStart(2,'0')}`;$('pageNumber').textContent=`${String(count).padStart(2,'0')} / ${total}`;$('progressLine').style.width=`${count/total*100}%`;$('prev').disabled=n===0;$('next').disabled=end;$('tip').textContent=n===0?'TOCA LA PORTADA PARA ABRIR TU ÁLBUM':end?'FIN DEL ÁLBUM · GRACIAS POR VISITARNOS':'ARRASTRA UNA ESQUINA O UTILIZA LAS FLECHAS'}
function center(){motionHold();motionResume();frame.style.transform='';if(!album||album.getOrientation()==='portrait')return;const n=album.getCurrentPageIndex();if(![0,total,last].includes(n))return;const p=host.querySelector(`[data-page="${n}"]`);if(p){const b=frame.getBoundingClientRect(),a=p.getBoundingClientRect();if(a.width)frame.style.transform=`translateX(${b.left+b.width/2-a.left-a.width/2}px)`;}}
function groups(){return singleView()?[...Array.from({length:total+1},(_,i)=>[i]),[last]]:[[0],...Array.from({length:Math.floor(total/2)},(_,i)=>[i*2+1,i*2+2]), total%2 ? [[total]][0] : null,[last]].filter(Boolean)}
function gi(){return Math.max(0,groups().findIndex(g=>g.includes(current)))}
function fbRender(){const group=groups()[gi()];host.className='fallback'+(group.length===1?' single':'');host.replaceChildren(...group.map(n=>{const p=make(n);p.classList.add('fb-page');return p}));status()}
async function fbFlip(dir){if(busy)return;const g=groups(),i=gi(),j=i+dir;if(j<0||j>=g.length)return;busy=true;pageTurning=true;motionHold();const token=++serial;const target=g[j],p=host.children[dir>0?host.children.length-1:0],r=p.getBoundingClientRect(),h=host.getBoundingClientRect();const W=r.width,H=r.height;const wrap=document.createElement('div');wrap.className='curl';wrap.style.cssText=`left:${r.left-h.left}px;top:0;width:${W}px;height:${H}px;right:auto;bottom:auto`;const strips=18;for(let k=0;k<strips;k++){const s=document.createElement('div');s.className='curl-strip';s.style.cssText=`left:${k*W/strips}px;width:${W/strips+1}px`;const cp=p.cloneNode(true);cp.style.cssText=`width:${W}px;left:${-k*W/strips}px;top:0`;s.append(cp);wrap.append(s)}current=target[0];fbRender();host.append(wrap);paper();if(current>0&&!autoMusicStarted)startMusic();const start=performance.now(),duration=1550;await new Promise(resolve=>{function step(now){if(token!==serial){resolve();return}const u=Math.min(1,(now-start)/duration),t=u*u*(3-2*u),sign=dir>0?-1:1;let x=dir>0?0:W;for(let k=0;k<strips;k++){const idx=dir>0?k:strips-1-k;const a=sign*(Math.PI*.93*t+Math.sin(Math.PI*t)*(.2+idx/strips*.5));const s=wrap.children[idx];const base=idx*W/strips;s.style.transform=`translate3d(${x-base-(dir<0?W/strips:0)}px,${Math.sin(Math.PI*t)*(-8*idx/strips)}px,${Math.sin(Math.PI*t)*idx/strips*65}px) rotateY(${a}rad)`;x+=Math.cos(a)*W/strips*(dir>0?1:-1);s.style.opacity=String(Math.min(1,(1-u)*7))}if(u<1)requestAnimationFrame(step);else resolve()}requestAnimationFrame(step)});if(token===serial){wrap.remove();busy=false;pageTurning=false;motionResume()}}
function flip(dir){motionHold();motionResume();unlock();if(album){const n=album.getCurrentPageIndex();if(album.getOrientation()==='portrait'&&((n===total&&dir>0)||(n===last&&dir<0))){album.flip(dir>0?last:total,'bottom');return;}dir>0?album.flipNext('bottom'):album.flipPrev('bottom')}else fbFlip(dir)}
function layoutMin(){return Math.max(1,Math.floor(frame.clientWidth*(singleView()?.76:.40)))}
function syncEngineLayout(){fit();if(album){const settings=album.getSettings?.();if(settings){settings.minWidth=layoutMin();settings.usePortrait=true;}}}
window.addEventListener('resize',syncEngineLayout,true);
if(window.St?.PageFlip){
  try{
    for(let n=0;n<=last;n++)host.append(make(n));
    album=new St.PageFlip(host,{width:560,height:840,size:'stretch',minWidth:layoutMin(),maxWidth:820,minHeight:60,maxHeight:1230,showCover:true,usePortrait:true,autoSize:false,drawShadow:true,maxShadowOpacity:.62,flippingTime:1550,mobileScrollSupport:true,clickEventForward:true,useMouseEvents:true});
    album.loadFromHTML(host.querySelectorAll('.book-page'));
    let previousPage=0;
    function syncClosedPage(){const n=album.getCurrentPageIndex();if(album.getOrientation()==='portrait'&&n===spacer){const dest=previousPage===last?total:last;album.turnToPage(dest);previousPage=dest;status();center();return false}previousPage=n;status();center();return true}
    album.on('flip',()=>{if(!syncClosedPage())return;paper();if(album.getCurrentPageIndex()>0&&!autoMusicStarted)startMusic()});
    album.on('changeOrientation',()=>{syncClosedPage()});album.on('changeState',e=>{pageTurning=e.data!=='read';motionHold();if(!pageTurning){status();center();motionResume();}});
    status();center();
  }catch(e){album=null;host.replaceChildren();fbRender()}
}else fbRender();
// Restore the neutral geometry before the page-flip engine measures pointer coordinates.
function beginGesture(){gestureActive=true;motionHold();}
function endGesture(){gestureActive=false;motionResume();}
for(const ev of ['pointerdown','touchstart','mousedown'])host.addEventListener(ev,beginGesture,{capture:true,passive:true});
for(const ev of ['pointerup','pointercancel','touchend','touchcancel','mouseup'])window.addEventListener(ev,endGesture,{capture:true,passive:true});
window.addEventListener('blur',endGesture);
host.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){motionHold();motionResume();}},{passive:true,capture:true});
host.addEventListener('pointerdown',unlock,{passive:true});
host.addEventListener('pointerup',()=>{if((album?album.getCurrentPageIndex():current)===0&&!autoMusicStarted)startMusic()},{passive:true});
let start;host.addEventListener('pointerdown',e=>{if(!album)start=[e.clientX,e.clientY]});
host.addEventListener('pointerup',e=>{if(album||!start)return;const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;if(Math.abs(dx)>32&&Math.abs(dx)>Math.abs(dy))flip(dx<0?1:-1);else if(current===0&&Math.abs(dx)<12&&Math.abs(dy)<12){if(!autoMusicStarted)startMusic();flip(1)}});
host.addEventListener('pointercancel',()=>start=null);
$('next').onclick=()=>{if((album?album.getCurrentPageIndex():current)===0&&!autoMusicStarted)startMusic();flip(1)};$('prev').onclick=()=>flip(-1);
document.addEventListener('keydown',e=>{if(e.key==='ArrowRight')flip(1);if(e.key==='ArrowLeft')flip(-1)});
$('music').onclick=async()=>{const a=$('soundtrack');if(a.paused){await startMusic(true)}else{a.pause();syncMusicUi()}};
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.body.classList.contains('expanded'))document.body.classList.remove('expanded');else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else document.body.classList.add('expanded')}catch(e){document.body.classList.toggle('expanded')} $('fullLabel').textContent=document.fullscreenElement||document.body.classList.contains('expanded')?'Salir de pantalla completa':'Pantalla completa';window.dispatchEvent(new Event('resize'))};
let timer;function relayout(){clearTimeout(timer);timer=setTimeout(()=>{syncEngineLayout();if(album){try{album.update();}catch(e){}status();center()}else fbRender()},75)}
window.addEventListener('resize',relayout);document.addEventListener('fullscreenchange',()=>{$('fullLabel').textContent=document.fullscreenElement?'Salir de pantalla completa':'Pantalla completa';relayout()});new ResizeObserver(relayout).observe($('bookSlot'));
syncMusicUi();
})();