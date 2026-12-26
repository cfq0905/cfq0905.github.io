/*
© 2026 Chon Feng Qi, https://chonfengqi.com. All rights reserved.
People and AI are welcome to read this website and to tell others about me.
Please don't copy or rebuild its design, code, 3D room or pictures without my permission.
*/
{
const $=s=>document.querySelector(s),page=$('#page'),ui=$('#ui');
/* which part shows: #room is the 3D room, anything else is the page */
let room=null,back=0,timer;
const route=()=>{
 const on=location.hash==='#room'&&!document.body.classList.contains('no3d');
 if(on===room)return;
 const first=room===null;room=on;clearTimeout(timer);window.stopTune?.();
 document.body.classList.toggle('in-room',on);
 if(on){back=first?0:scrollY;page.classList.add('away');ui.hidden=false;timer=setTimeout(()=>{page.hidden=true;},first?0:450);}
 else{page.hidden=false;ui.hidden=true;if(!first){const t=location.hash.length>1&&location.hash!=='#top'&&$(location.hash);t?t.scrollIntoView():scrollTo(0,back);}requestAnimationFrame(()=>page.classList.remove('away'));}
 window.setRoom?.(on);
};
addEventListener('hashchange',route);route();
/* light and dark mode, for the page and the room together. The choice is remembered on this device */
const html=document.documentElement,looks=document.querySelectorAll('.look');
const nameLook=()=>looks.forEach(b=>{const l='Switch to '+(html.classList.contains('light')?'dark':'light')+' mode';b.setAttribute('aria-label',l);b.title=l;});
const swap=quiet=>{const light=html.classList.toggle('light');try{localStorage.setItem('look',light?'light':'dark');}catch(e){}nameLook();if(quiet!==true)window.setLook?.(!light);};
window.swapLook=swap;
looks.forEach(b=>{
 b.innerHTML='<svg class="sun" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg><svg class="moon" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.5 14.2A8.8 8.8 0 0 1 9.8 3.5a8.8 8.8 0 1 0 10.7 10.7z"/></svg>';
 b.addEventListener('click',()=>{
  if(window.warpLook?.())return;
  if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const v=document.startViewTransition(()=>swap());v.ready.catch(()=>{});v.finished.catch(()=>{});}
  else swap();
 });
});
nameLook();
/* the 3D view only draws while the hero is on screen */
const seen={};
new IntersectionObserver(es=>es.forEach(e=>seen[e.target.className]=e.isIntersecting)).observe($('.hero'));
window.stageSeen=()=>seen.hero!==false;

/* fade each piece in the first time it comes into view */
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
 const io=new IntersectionObserver(es=>{let n=0;es.forEach(({target:e,isIntersecting,boundingClientRect:b})=>{
  if(!isIntersecting&&(b.bottom>0||!b.height))return;
  io.unobserve(e);const wait=isIntersecting?80*n++:0;
  setTimeout(()=>{e.classList.add('show');setTimeout(()=>e.classList.remove('rv','show'),700);},wait);
 });},{rootMargin:'0px 0px -8% 0px'});
 document.querySelectorAll('section:not(.hero) h2,.about .in,.facts,.aw .top,.ct p,.ct .btn,.card').forEach(e=>{e.classList.add('rv');io.observe(e);});
}

/* piano */
let ac=null;
const ringing=new Set();
const SEMI=[0,2,4,5,7,9,11],hz=s=>261.63*2**(s/12);
const tone=f=>{try{
 ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
 const t=ac.currentTime,g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.24,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+1.6);g.connect(ac.destination);
 ringing.add(g);setTimeout(()=>ringing.delete(g),1700);
 [[1,'triangle',1],[2,'sine',.3],[3,'sine',.1]].forEach(([k,ty,v])=>{const o=ac.createOscillator(),a=ac.createGain();o.type=ty;o.frequency.value=f*k;a.gain.value=v;o.connect(a);a.connect(g);o.start(t);o.stop(t+1.7);});
}catch(e){}};
window.playNote=i=>{tone(hz(SEMI[i%7]+12*(i/7|0)));window.onNote?.(i);};
/* songs: name, milliseconds per beat, then white keys counted from middle C, with :beats when a note is not one beat */
const SONGS=[
 ['Twinkle, Twinkle, Little Star',380,'0 0 4 4 5 5 4:2 3 3 2 2 1 1 0:2'],
 ['Ode to Joy, Beethoven',360,'2 2 3 4 4 3 2 1 0 0 1 2 2:1.5 1:.5 1:2 2 2 3 4 4 3 2 1 0 0 1 2 1:1.5 0:.5 0:2'],
 ['Minuet in G, Petzold',440,'11 7:.5 8:.5 9:.5 10:.5 11 7 7 12 10:.5 11:.5 12:.5 13:.5 14 7 7 10 11:.5 10:.5 9:.5 8:.5 9 10:.5 9:.5 8:.5 7:.5 6 7:.5 8:.5 9:.5 7:.5 8:3'],
 ['Canon in D, Pachelbel',620,'9 8 7 6 5 4 5 6 7 6 5 4 3 2 3 1 0:2'],
 ['Jingle Bells, Pierpont',320,'2 2 2:2 2 2 2:2 2 4 0:1.5 1:.5 2:4 3 3 3:1.5 3:.5 3 2 2 2:.5 2:.5 4 4 3 1 0:4']
];
let song=-1,queue=[],told=null;
/* only one tune at a time: stopping clears the notes still to come and fades the ones still sounding */
window.stopTune=()=>{
 queue.forEach(clearTimeout);queue=[];
 if(ac)ringing.forEach(g=>{const t=ac.currentTime,v=g.gain.value;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(v,t);g.gain.linearRampToValueAtTime(0,t+.05);});
 ringing.clear();
 const tell=told;told=null;tell?.('');
};
/* each call starts the next song from its beginning */
window.playTune=(f,tell)=>{
 stopTune();song=(song+1)%SONGS.length;
 const [name,ms,notes]=SONGS[song];let at=0;
 notes.split(' ').forEach(x=>{const [i,beats=1]=x.split(':').map(Number);queue.push(setTimeout(()=>f(i),at));at+=beats*ms;});
 queue.push(setTimeout(stopTune,at+900));
 told=tell;tell?.(name);
};
const pk=$('#pk');
const flash=b=>{b.classList.add('on');setTimeout(()=>b.classList.remove('on'),220);};
const draw=()=>{
 const n=innerWidth<700?8:15;if(pk.dataset.n==n)return;pk.dataset.n=n;pk.style.setProperty('--n',n);
 let h='';for(let i=0;i<n;i++)h+=`<button data-s="${SEMI[i%7]+12*(i/7|0)}" data-i="${i}" tabindex="-1">${'CDEFGAB'[i%7]}</button>`;
 for(let i=0;i<n-1;i++)if(![2,6].includes(i%7))h+=`<button class="k" style="left:${(i+1)/n*100}%" data-s="${SEMI[i%7]+1+12*(i/7|0)}" tabindex="-1" aria-label="${'CDEFGAB'[i%7]} sharp"></button>`;
 pk.innerHTML=h;
};
draw();addEventListener('resize',draw);
pk.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b){flash(b);tone(hz(+b.dataset.s));}});
/* small screens have fewer keys, so a high note lights the same letter lower down */
$('#play').addEventListener('click',()=>playTune(i=>{const b=pk.querySelector(`[data-i="${i}"]`)||pk.querySelector(`[data-i="${i%7}"]`);if(b)flash(b);playNote(i);},
 name=>{$('#now').textContent=name&&'Playing '+name;$('#stop').hidden=!name;$('#play').textContent=name?'Play another':'Play a little tune';}));
$('#stop').addEventListener('click',()=>{stopTune();$('#play').focus();});
}
