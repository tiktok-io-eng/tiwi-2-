import './sakura.js';
const C=window.UNIVERSE, $=id=>document.getElementById(id), wait=ms=>new Promise(r=>setTimeout(r,ms));
const secs=[0,1,2,3].map(i=>$('s'+i)), N=secs.length, veil=$('veil'), nav=$('nav'), music=$('music');
const tone=['ivory','','','warm'];
let cur=0,busy=false;
/* copy dari config */
$('wFor').textContent=C.nickname?`untuk ${C.nickname}`:''; $('wLine').textContent=C.welcome.line; $('begin').textContent=C.welcome.button;
document.title=C.title; const rc=$('roseCap'); rc.querySelector('h2').textContent=C.bouquet.title; rc.querySelector('p').textContent=C.bouquet.caption;
const mi=$('memoryIntro'); mi.querySelector('h1').textContent=C.memories.title; mi.querySelector('p').textContent=C.memories.hint;
$('sig').textContent=C.last.signature||'';
$('dots').innerHTML=secs.map(()=>'<i></i>').join('');
/* kelopak halaman pembuka (ringan, CSS saja) */
$('s0').querySelector('.petals').innerHTML=Array.from({length:9},(_,i)=>`<i style="left:${(i*11+Math.random()*8)|0}%;animation-duration:${16+Math.random()*10}s;animation-delay:${-Math.random()*20}s;transform:scale(${.7+Math.random()*.7})"></i>`).join('');

/* ===== musik terpusat: satu elemen audio untuk seluruh perjalanan ===== */
const au=new Audio(); au.loop=true; au.preload='auto'; let vol=.7, muted=false, fade=0, hasSrc=false;
const setV=()=>{au.volume=muted?0:Math.max(0,Math.min(1,vol*(fade||0)))}; 
function ramp(to,ms=900){cancelAnimationFrame(ramp.id);const from=fade,t0=performance.now();const s=n=>{const k=Math.min(1,(n-t0)/ms);fade=from+(to-from)*k;setV();if(k<1)ramp.id=requestAnimationFrame(s);else if(!to)au.pause();};ramp.id=requestAnimationFrame(s);}
function setSrc(src,title){au.src=src;hasSrc=true;$('mTitle').textContent=title||'Music';}
au.addEventListener('error',()=>{hasSrc=false;$('mTitle').textContent='Pilih lagu';document.body.classList.remove('playing');});
au.addEventListener('timeupdate',()=>{if(au.duration)$('mSeek').value=au.currentTime/au.duration*1000;});
au.addEventListener('play',()=>document.body.classList.add('playing')); au.addEventListener('pause',()=>document.body.classList.remove('playing'));
setSrc(C.music.src,C.music.title);
async function playMusic(){ if(!hasSrc){$('music').classList.add('open');return;} try{await au.play();ramp(1,1600);}catch(e){} }
$('mPlay').onclick=()=>{ if(!hasSrc&&!au.src){$('mFile').click();return;} if(au.paused)playMusic(); else ramp(0,500); $('music').classList.toggle('open',true); };
$('mTitle').onclick=()=>$('music').classList.toggle('open');
$('mSeek').oninput=e=>{if(au.duration)au.currentTime=e.target.value/1000*au.duration;};
$('mVol').oninput=e=>{vol=e.target.value/100;muted=false;setV();};
$('mMute').onclick=()=>{muted=!muted;setV();};
$('mPick').onclick=()=>$('mFile').click();
$('mFile').onchange=e=>{const f=e.target.files[0];if(!f)return;if(au._u)URL.revokeObjectURL(au._u);au._u=URL.createObjectURL(f);setSrc(au._u,f.name.replace(/\.[^.]+$/,''));playMusic();};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#music'))$('music').classList.remove('open');});

/* ===== siklus tiap section ===== */
let roseT=0;
const hooks={
  1:{async enter(){
      const h=$('roseHost'); h.classList.remove('in'); const f=document.createElement('iframe'); f.title='Particle Rose Bouquet'; f.setAttribute('loading','eager');
      const ready=new Promise(r=>f.addEventListener('load',r,{once:true})); f.src='rose/index.html'; h.appendChild(f);
      await Promise.race([ready,wait(6000)]); await wait(500);
      return ()=>{h.classList.add('in'); rc.classList.add('show'); setTimeout(()=>rc.classList.remove('show'),6500); roseT=setTimeout(()=>{if(cur===1)playEnvelope();},37000);};
    },
    exit(){clearTimeout(roseT);resetEnv();nNext.classList.remove('pulse');rc.classList.remove('show');const h=$('roseHost');h.classList.remove('in');h.innerHTML='';}},
  2:{async enter(){await SakuraAPI.start();return()=>{};}, exit(){SakuraAPI.stop();}},
  3:{async enter(){
      const L=$('lastLines'); L.innerHTML=C.last.lines.map(t=>`<p>${t}</p>`).join(''); $('sig').classList.remove('in');$('s3').querySelector('.row').classList.remove('in');
      return ()=>{[...L.children].forEach((p,i)=>setTimeout(()=>p.classList.add('in'),700+i*1700)); const d=700+L.children.length*1700; setTimeout(()=>$('sig').classList.add('in'),d); setTimeout(()=>$('s3').querySelector('.row').classList.add('in'),d+1400);};
    }, exit(){}}
};
const nNext=$('nNext'); let envRun=0;
const L=C.letter||{paragraphs:[]};
function resetEnv(){envRun++;const e=$('env');e.className='';e.innerHTML='';$('readHost').className='';$('readHost').innerHTML='';nNext.classList.remove('pulse');}
async function playEnvelope(){
  if(cur!==1||envRun<0) return; const my=++envRun, ok=()=>my===envRun&&cur===1;
  const e=$('env'), host=$('readHost'); host.className=''; host.innerHTML=''; clearTimeout(roseT);
  e.innerHTML=`<div class="fl"><div class="eb" id="eb"><div class="eback"></div><div class="paper" id="paper"></div><div class="efront"></div><div class="eflap" id="eflap"></div><div class="seal" id="seal">${(L.to||'T')[0]}</div></div></div>`;
  e.className='show'; await wait(60); e.classList.add('in'); $('eb').classList.add('rise');
  setTimeout(()=>{ if(!ok())return; const h=$('roseHost'); h.classList.remove('in'); setTimeout(()=>{if(ok())h.innerHTML='';},1600); },2200);
  await wait(2600); if(!ok())return; $('seal').classList.add('off'); $('eflap').classList.add('open'); await wait(600); if(!ok())return; $('eflap').classList.add('behind');
  await wait(1000); if(!ok())return; $('paper').classList.add('out'); await wait(1900); if(!ok())return;
  const paper=$('paper'), r0=paper.getBoundingClientRect(); $('eb').classList.add('gone');
  paper.innerHTML=`<div class="pin_"><h3 class="lt">Untuk ${L.to||''},</h3>${L.paragraphs.map(t=>`<p>${t}</p>`).join('')}<p>${L.closing||''}<br><i>${L.from||''}</i></p><div class="lbtns"><button class="lbtn" id="lNext">Lihat kenangan kami</button><button class="lbtn" id="lAgain">Baca lagi</button></div></div>`;
  host.classList.add('on'); host.appendChild(paper); paper.classList.remove('out'); paper.classList.add('read');
  const r1=paper.getBoundingClientRect(); paper.animate([{transform:`translate(${r0.left+r0.width/2-(r1.left+r1.width/2)}px,${r0.top+r0.height/2-(r1.top+r1.height/2)}px) scale(${r0.width/r1.width})`,opacity:.9},{transform:'none',opacity:1}],{duration:1300,easing:'cubic-bezier(.16,.84,.24,1)'});
  await wait(900); if(!ok())return;
  const els=[...paper.querySelectorAll('.lt,p,.lbtns')]; els.forEach((x,i)=>setTimeout(()=>x.classList.add('on'),i*1500));
  $('lNext').onclick=()=>go(2); $('lAgain').onclick=()=>playEnvelope();
  setTimeout(()=>{if(ok())nNext.classList.add('pulse');},els.length*1500);
}
addEventListener('message',ev=>{ if(ev.data==='rose-burst'){const f=document.querySelector('#roseHost iframe'); if(f&&ev.source===f.contentWindow&&cur===1) playEnvelope();} });
function ui(){
  [...$('dots').children].forEach((d,i)=>d.classList.toggle('on',i===cur));
  $('nBack').disabled=cur<=1; nNext.disabled=cur>=N-1; $('nReplay').style.display=(cur===1||cur===2)?'':'none';
  nav.classList.toggle('hide',cur===0); music.classList.toggle('hide',cur===0);
  document.body.classList.toggle('darkui',cur===1||cur===2||cur===3);
  $('nav').querySelector('#nHome').disabled=cur===0;
}
async function go(n){
  if(busy||n===cur||n<0||n>=N) return; busy=true;
  veil.className=tone[n]?tone[n]:''; veil.classList.add('on'); await wait(750);
  const old=cur; hooks[old]&&hooks[old].exit(); secs[old].classList.remove('on');
  secs[n].classList.add('on'); cur=n; let reveal=()=>{}; if(hooks[n]) reveal=await hooks[n].enter()||reveal;
  ui(); veil.classList.remove('on'); reveal(); await wait(800); busy=false;
}
const pin=$('pin'), pD=$('pDots'), s0=secs[0]; let buf='';
const PIN=String(C.pin||'');
$('pHint').textContent=C.pinHint||''; pD.innerHTML=[...PIN].map(()=>'<i></i>').join('');
$('pPad').innerHTML=[1,2,3,4,5,6,7,8,9].map(n=>`<button data-k="${n}">${n}</button>`).join('')+'<button class="z" data-k="x" aria-label="Hapus">&#9003;</button><button data-k="0">0</button><span></span>';
const paint=()=>[...pD.children].forEach((d,i)=>d.classList.toggle('f',i<buf.length));
async function key(k){
  if(busy) return; if(k==='x') buf=buf.slice(0,-1); else if(buf.length<PIN.length) buf+=k; paint();
  if(buf.length===PIN.length){
    if(buf===PIN){ busy=false; pin.classList.remove('in'); music.classList.remove('hide'); playMusic(); await go(1); pin.classList.remove('show'); s0.classList.remove('pinning'); buf=''; paint(); }
    else { pD.classList.add('bad'); await wait(480); pD.classList.remove('bad'); buf=''; paint(); }
  }
}
$('pPad').onclick=e=>{const b=e.target.closest('button');if(b)key(b.dataset.k);};
function closePin(){pin.classList.remove('in'); setTimeout(()=>{pin.classList.remove('show');s0.classList.remove('pinning');},450); buf=''; paint();}
$('pCancel').onclick=closePin;
addEventListener('keydown',e=>{ if(cur!==0||!pin.classList.contains('in')) return; if(/^\d$/.test(e.key)) key(e.key); else if(e.key==='Backspace') key('x'); else if(e.key==='Escape') closePin(); });
$('begin').onclick=()=>{ if(!PIN){music.classList.remove('hide');playMusic();go(1);return;} s0.classList.add('pinning'); pin.classList.add('show'); requestAnimationFrame(()=>requestAnimationFrame(()=>pin.classList.add('in'))); };
nNext.onclick=()=>go(cur+1); $('nBack').onclick=()=>go(cur-1); $('nHome').onclick=()=>go(0);
$('again').onclick=()=>go(0); $('toTree').onclick=()=>go(2);
$('nReplay').onclick=async()=>{ if(busy)return; if(cur===2){SakuraAPI.replay();return;} if(cur===1){busy=true;veil.classList.add('on');await wait(600);hooks[1].exit();const r=await hooks[1].enter();veil.classList.remove('on');r();await wait(700);busy=false;} };
addEventListener('keydown',e=>{ if(document.getElementById('photoModal').classList.contains('open')) return; if(e.key==='ArrowRight'&&cur>0)go(cur+1); if(e.key==='ArrowLeft'&&cur>1)go(cur-1); });
secs[0].classList.add('on'); ui(); music.classList.add('hide');
