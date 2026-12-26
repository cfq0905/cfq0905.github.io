/*
© 2026 Chon Feng Qi, https://chonfengqi.com. All rights reserved.
People and AI are welcome to read this website and to tell others about me.
Please don't copy or rebuild its design, code, 3D room or pictures without my permission.
*/
/* The 3D room. index.html is the page; this file only draws and runs the room. */
{
const SKY='#9ccdec',FRAME='data:image/jpeg;base64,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';
const inRoom=()=>location.hash==='#room';
const LINK={li:'https://www.linkedin.com/in/feng-qi-chon-785788365',gh:'https://github.com/cfq0905',ig:'https://www.instagram.com/chonfengqi',aicc:'https://aicc-official.org/',song:'https://www.youtube.com/watch?v=rFDsq0wwylY'};
const out=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
/* one copy of the CV, used by both the room and the page view */
const CV={
 projects:[
  ['Enhanced Penang Smart Parking','Smart parking concept','Tackles parking shortages and illegal parking in Penang. Drivers can message each other, share availability and arrange parking spot handovers in real time, to reduce circling and congestion.','#4d8fd6'],
  ['Zephrus','Floating Offshore Hybrid Turbine','Floating design with vertical-axis turbines on a hexagonal platform, generating electricity from both wind and ocean currents. It stores power in an onboard battery and uses a GPS-controlled sail to travel to sites and back to shore, avoiding subsea cables.','#3ec6b8']],
 awards:[
  ['Malaysia AI Olympiad (MAIO)','Silver Medal, 2025 and 2026','#b9c3ca'],
  ['IOAI 2025 Malaysian national team selection','Finalist, ranked 7th nationally','#3ec6b8'],
  ['Asia-Pacific Olympiad of AI (APOAI)','Competitor, 2026','#3ec6b8'],
  ['Malaysia Computing Challenge (MCC)','Gold Medal, 2024 and 2025, Silver Medal, 2023','#f5c542'],
  ['Malaysia Computing Olympiad (MCO)','Finalist, 2025','#3ec6b8'],
  ['USA Computing Olympiad (USACO)','Reached Silver division, 2026','#b9c3ca'],
  ['BEST! Anak Penang','2022 to 2024','#ff8a3d'],
  ['School awards','Outstanding Performance Award for Academic and Co-curricular Excellence (2024), Outstanding Technology Award (2023), School Scholarship (2020 and 2024)','#ff8a3d']],
 courses:'PyTorch for Deep Learning, Deep Learning and Machine Learning by DeepLearning.AI, Google AI Professional Certificate, Google Prompting Essentials, CS50’s Introduction to Programming with Python'
};
const $=s=>document.querySelector(s);

const run=THREE=>{
const gold='#f5c542',silver='#b9c3ca',bronze='#cd7f32',teal='#3ec6b8';
const li=(t,s,c)=>`<li><span class="dot" style="background:${c||'#ff8a3d'}"></span><div><strong>${t}</strong>${s?`<small>${s}</small>`:''}</div></li>`;
const aw=i=>li(...CV.awards[i]);

/* the stations follow the sections of the page, in the same order */
const S=[
{id:'about',name:'About me',spot:[-5.2,4.1],lbl:[-6.9,3.7,4.1],html:`<img class="me" src="me.webp" alt="Chon Feng Qi"><p class="tag">Photo wall, about me</p><h2>Hi, I'm Chon Feng Qi</h2><p>I'm from Bayan Lepas, Penang. I work with AI, robots and code, and I play piano when I need a break.</p><ul>${li('INTI International College Penang','Cambridge A-Levels, Jan 2025 to Jun 2026. A* in Chemistry, Physics and Pure Mathematics, A in Further Mathematics')}${li('Han Chiang High School','IGCSE, Jan 2020 to Dec 2024')}${li('Code and AI','Python, C++, PyTorch, Streamlit',teal)}${li('Hardware','Arduino, Microbit, ESP32, 3D printing, LEGO robotics',teal)}${li('Courses',CV.courses,teal)}${li('Languages','English, Chinese, Malay',teal)}</ul>`},
{id:'awards',name:'Awards',spot:[-5,-1.8],lbl:[-6.9,3.7,-1.8],html:`<p class="tag">Trophy wall, awards</p><h2>Honors and awards</h2><ul>${li('Bronze Medal, IOAI 2026','International Olympiad in Artificial Intelligence, representing Malaysia in Astana, Kazakhstan',bronze)}</ul><h3>Artificial Intelligence (AI)</h3><ul>${[0,1,2].map(aw).join('')}</ul><h3>Computing</h3><ul>${[3,4,5].map(aw).join('')}</ul><h3>Robotics</h3><ul>${li('FIRST LEGO League (FLL), Malaysia','Silver Champion’s Award, 2022',silver)}${li('FIRST LEGO League (FLL), Asia Pacific','2nd in Robot Design, 4th in Robot Performance, Australia, 2023',silver)}</ul><h3>Other awards</h3><ul>${[6,7].map(aw).join('')}</ul>`},
{id:'projects',name:'Projects',spot:[1.75,1.75],lbl:[.3,2.75,.3],html:`<p class="tag">Model table, projects</p><h2>Two ideas in miniature</h2><ul>${CV.projects.map(p=>`<li><span class="dot" style="background:${p[3]}"></span><div><strong>${p[0]}</strong><small>${p[1]}</small>${p[2]}</div></li>`).join('')}</ul>`},
{id:'experience',name:'Experience',spot:[-3.6,-4.6],lbl:[-3.6,3.7,-6.9],html:`<p class="tag">Workbench, experience</p><h2>Experience</h2><ul>${li('Robotics and Programming Teacher and Coach','Assassins Robotics, part-time, Jan 2025 to present. I teach robotics, Python, Arduino and Microbit, and coach students for the FIRST LEGO League Challenge.')}${li('Contributor, Testing Team and Author',out(LINK.aicc,'AI Community Contest (AICC)')+', Aug 2026 to present. I write and test problems for this monthly IOAI-style contest.')}${li('Team Leader and Programmer','FIRST LEGO League team, Han Chiang High School, 2022 and 2023')}${li('President, school Robotics Club','2023')}</ul><button class="btn" id="wake">Wake the robot</button>`},
{id:'music',name:'Music',spot:[1,-3.9],lbl:[1,3.7,-6.9],html:`<p class="tag">Piano, music</p><h2>The other keyboard</h2><ul>${li('ARSM Piano Diploma','ABRSM')}${li('Grade 8 Piano and Grade 8 Music Theory','Both with Merit')}${li('1st place, Pianist Class','Grand International Music Festival, Malaysia',gold)}${li('Silver Award','Represented Malaysia in China, August 2026',silver)}${li('Co-composer, school graduation song','2024. '+out(LINK.song,'Watch it on YouTube'))}</ul><p><strong>Try it:</strong> tap the keys or press A to K.</p><div class="keys">${'ASDFGHJK'.split('').map((k,i)=>`<button data-n="${i}" aria-label="Note ${i+1}">${k}</button>`).join('')}</div><button class="btn" id="tune">Play a little tune</button>`},
{id:'contact',name:'Contact',spot:[5.2,-5.3],lbl:[5.2,3.7,-6.9],html:`<p class="tag">Door, contact</p><h2>Knock knock</h2><p>Want to talk about robots, AI or music? Find me here:</p><div class="pills"><a href="mailto:qfchon@gmail.com"><b>Email</b>qfchon@gmail.com</a><a href="${LINK.li}" target="_blank" rel="noopener"><b>LinkedIn</b>feng-qi-chon-785788365</a><a href="${LINK.gh}" target="_blank" rel="noopener"><b>GitHub</b>cfq0905</a><a href="${LINK.ig}" target="_blank" rel="noopener"><b>Instagram</b>chonfengqi</a></div>`}
];

/* renderer, scene, camera */
const R=new THREE.WebGLRenderer({antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,1.75));
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
$('#stage').appendChild(R.domElement);
const scene=new THREE.Scene();
scene.background=new THREE.Color(SKY);
const cam=new THREE.PerspectiveCamera(38,1,1,320);
const OFF=new THREE.Vector3(9,11,9);
let zoom=1;
/* userZoom is set by the visitor, 1 is the normal view, smaller is closer */
const ZMIN=.38;let ZMAX=1.9,zfar=1.9,userZoom=1;
const setZoom=z=>{userZoom=Math.max(ZMIN,Math.min(ZMAX,z));$('#zin').disabled=userZoom<=ZMIN;$('#zout').disabled=userZoom>=ZMAX;};
const size=()=>{const w=innerWidth,h=innerHeight;R.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();zoom=w/h<.8?1.6:w/h<1.2?1.25:1;
 /* narrow screens may go further out, so the whole room still fits */
 ZMAX=Math.max(zfar,2.15*zfar/1.9/(w/h)/zoom);setZoom(userZoom);};
size();addEventListener('resize',size);

scene.add(new THREE.HemisphereLight('#ffffff','#a9bccb',.72));
const sun=new THREE.DirectionalLight('#fff0dc',.55);
sun.position.set(6,12,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:1,far:40});
sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0005;scene.add(sun);
const lamp=new THREE.PointLight('#ffb35c',.35,9);lamp.position.set(-4.5,3,-5);scene.add(lamp);
const glow=new THREE.PointLight('#3ec6b8',.25,5);glow.position.set(-4,2,-5.4);scene.add(glow);

/* helpers */
const picks=[];let cur=null;
const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.75},o||{}));
const mat=c=>typeof c==='string'?M(c):c;
const put=(geo,m,x,y,z,par)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;(par||scene).add(o);if(cur){o.userData.st=cur;picks.push(o);}return o;};
const box=(w,h,d,c,x,y,z,par)=>put(new THREE.BoxGeometry(w,h,d),mat(c),x,y+h/2,z,par);
const cyl=(rt,rb,h,c,x,y,z,par,n)=>put(new THREE.CylinderGeometry(rt,rb,h,n||22),mat(c),x,y+h/2,z,par);
const ball=(r,c,x,y,z,par)=>put(new THREE.SphereGeometry(r,22,16),mat(c),x,y,z,par);

/* room shell */
box(14,.3,14,'#d9a066',0,-.3,0);
for(let i=-6;i<=6;i++)box(.04,.01,14,'#c48a52',i,0,0);
box(14.3,4.6,.3,'#3b5878',0,-.3,-7.15);
box(.3,4.6,14.3,'#34506e',-7.15,-.3,-.15);
box(14,.25,.1,'#f2e6d0',0,0,-6.95);
box(.1,.25,14,'#f2e6d0',-6.95,0,0);
/* window above the piano */
box(2.7,1.5,.1,'#f2e6d0',1,2.05,-6.98);
box(2.4,1.2,.05,new THREE.MeshBasicMaterial({color:'#bfe5f8'}),1,2.2,-6.9);
const cl=new THREE.MeshBasicMaterial({color:'#ffffff'});
[[.3,2.62,.13],[.5,2.68,.18],[.72,2.62,.13],[1.35,3.05,.1],[1.5,3.08,.13],[1.66,3.05,.09]].forEach(([x,y,r])=>{ball(r,cl,x,y,-6.86).scale.z=.2;});
ball(.2,new THREE.MeshBasicMaterial({color:'#ffd35c'}),1.85,2.7,-6.88).scale.z=.2;
box(.06,1.2,.06,'#f2e6d0',1,2.2,-6.86);
/* rug under the project table */
cyl(3,3,.04,'#e4572e',.3,0,.3);cyl(2.4,2.4,.05,'#f2c14e',.3,0,.3);cyl(1.8,1.8,.06,'#e4572e',.3,0,.3);
/* beanbag */
const bb=ball(.75,'#3ec6b8',5.3,.45,.2);bb.scale.y=.65;

/* piano */
cur='music';
box(3,1.6,.8,'#1b1b1f',1,0,-6.5);
box(3.1,.08,.9,'#26262b',1,1.6,-6.5);
box(3,.12,.55,'#1b1b1f',1,.86,-5.85);
box(.15,.86,.15,'#1b1b1f',-.4,0,-5.7);box(.15,.86,.15,'#1b1b1f',2.4,0,-5.7);
box(.7,.45,.03,'#fffaf0',1,1.15,-6.08);
const wk=[];for(let i=0;i<14;i++)wk.push(box(.2,.08,.45,'#fafafa',-.4+.107+i*.2143,.98,-5.8));
[0,1,3,4,5,7,8,10,11,12].forEach(i=>box(.12,.08,.26,'#111111',-.4+(i+1)*.2143,1.02,-5.92));
box(1.4,.55,.5,'#3a2a20',1,0,-4.9);

/* photo wall: framed photo, notice board and a low cabinet */
cur='about';
box(.7,.7,3.2,'#f2e6d0',-6.62,0,4.1);
box(.08,1.7,1.34,'#f5c542',-6.95,1.35,4.95);
const tex=new THREE.TextureLoader().load(FRAME);
const ph=put(new THREE.PlaneGeometry(1.14,1.5),new THREE.MeshBasicMaterial({map:tex}),-6.9,2.2,4.95);ph.rotation.y=Math.PI/2;ph.castShadow=false;
box(.08,1.3,1.7,'#c79a63',-6.96,1.55,3.2);
[[1.75,2.65,'#fffaf0'],[2.25,3.2,'#f2c14e'],[1.75,3.7,'#3ec6b8'],[2.3,2.68,'#ff8a3d'],[2.3,3.72,'#fffaf0'],[1.72,3.2,'#ff8a3d']].forEach(([y,z,c])=>box(.03,.36,.36,c,-6.9,y,z).rotation.x=(z*7%3-1)*.08);
cyl(.14,.11,.24,'#e9eef0',-6.6,.7,5.4);ball(.2,'#5fae5a',-6.6,1.08,5.4);ball(.15,'#4e9a4a',-6.55,1.24,5.32);
box(.36,.08,.5,'#e4572e',-6.6,.7,2.95);box(.33,.08,.45,'#3ec6b8',-6.6,.78,2.95);

/* workbench with the robot, a laptop and a screen */
cur='experience';
box(3.4,.1,1.2,'#6d7f8c',-3.6,1.1,-6.3);
[[-5.2,-6.8],[-2,-6.8],[-5.2,-5.8],[-2,-5.8]].forEach(([x,z])=>box(.1,1.1,.1,'#4a5864',x,0,z));
box(2.6,1.35,.08,'#16222c',-3.6,1.95,-6.97).userData.screen=true;
const scrM=M('#0e3b43',{emissive:'#3ec6b8',emissiveIntensity:.6});
box(.8,.04,.5,'#cfd8dc',-2.7,1.2,-6.15);box(.8,.5,.04,scrM,-2.7,1.24,-6.42).rotation.x=-.2;
box(.45,.22,.32,'#e4572e',-4.85,1.2,-6.35);
const gear=put(new THREE.TorusGeometry(.16,.05,8,14),M('#ff8a3d'),-4.4,1.25,-5.95);gear.rotation.x=Math.PI/2;
const rob=new THREE.Group();rob.position.set(-3.75,1.2,-6.2);scene.add(rob);
box(.55,.4,.45,'#f2c14e',0,.08,0,rob);
[[-.3,.15],[.3,.15],[-.3,-.15],[.3,-.15]].forEach(([x,z])=>{const w=put(new THREE.CylinderGeometry(.1,.1,.06,16),M('#1d2b36'),x,.1,z,rob);w.rotation.z=Math.PI/2;});
const hd=new THREE.Group();hd.position.set(0,.48,0);rob.add(hd);
box(.38,.28,.32,'#e9eef0',0,0,0,hd);
const eyeM=M('#3ec6b8',{emissive:'#3ec6b8',emissiveIntensity:1.2});
ball(.045,eyeM,-.08,.15,.165,hd);ball(.045,eyeM,.08,.15,.165,hd);
cyl(.015,.015,.2,'#555555',0,.28,0,hd);
const antM=M('#ff4d4d',{emissive:'#ff4d4d',emissiveIntensity:1});
ball(.05,antM,0,.5,0,hd);

/* the two project models on the table */
const parking=()=>{const g=new THREE.Group();
 box(1.6,.06,1.5,'#66758a',0,0,0,g);box(1.6,.1,.2,'#7dbb74',0,0,-.68,g);
 [-.6,-.2,.2,.6].forEach(x=>box(.025,.01,.55,'#ffffff',x,.06,-.28,g));
 [-.65,-.35,-.05,.25,.55].forEach(x=>box(.17,.01,.03,'#ffd35c',x,.06,.36,g));
 const car=(c,x,z)=>{const v=new THREE.Group();v.position.set(x,.1,z);g.add(v);
  box(.22,.09,.42,c,0,0,0,v);box(.18,.09,.22,'#1c2740',0,.09,-.02,v);box(.16,.015,.2,c,0,.18,-.02,v);
  [[-.1,.13],[.1,.13],[-.1,-.13],[.1,-.13]].forEach(([a,b])=>{const w=put(new THREE.CylinderGeometry(.05,.05,.04,14),M('#141b2d'),a,0,b,v);w.rotation.z=Math.PI/2;});
  [-.07,.07].forEach(a=>box(.05,.03,.01,'#fff6d8',a,.03,.212,v));return v;};
 const bub=(x,z,c)=>{const b=new THREE.Group();b.position.set(x,.52,z);g.add(b);b.rotation.y=Math.PI/4;
  const s=put(new THREE.SphereGeometry(.15,24,16),M(c),0,0,0,b);s.scale.set(1.25,.85,.4);
  const p=put(new THREE.ConeGeometry(.045,.12,12),M(c),-.05,-.15,0,b);p.rotation.z=Math.PI-.3;
  [-.08,0,.08].forEach(x=>ball(.021,M(c==='#ffffff'?'#141b2d':'#ffffff'),x,0,.06,b));return b;};
 car('#f0562a',-.4,-.28);car('#ffd35c',0,-.28);
 const mv=car('#3ec6b8',.4,.3),b1=bub(0,-.28,'#ffffff'),b2=bub(.4,.3,'#2f7fd1');
 cyl(.018,.018,.55,'#e9eef2',-.72,.06,.12,g);{const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d');q.fillStyle='#2f7fd1';q.fillRect(0,0,128,128);q.fillStyle='#fff';q.font='700 104px Gabarito,Arial,sans-serif';q.textAlign='center';q.fillText('P',64,101);const a=new THREE.Group();a.position.set(-.705,.5,.142);a.rotation.y=Math.PI/4.5;g.add(a);box(.26,.26,.03,'#2f7fd1',0,0,0,a);put(new THREE.PlaneGeometry(.24,.24),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}),0,.13,.017,a).castShadow=false;}
 [-.55,.1,.62].forEach((x,i)=>{cyl(.025,.03,.14,'#7a5136',x,.1,-.69,g);ball(.12,i%2?'#5da862':'#4b9457',x,.33,-.69,g);});
 g.tick=t=>{const z=-.28+.58*(.5+.5*Math.cos(t*.8));mv.position.z=z;b2.position.z=z;b1.position.y=.52+Math.sin(t*2)*.015;b2.position.y=.52+Math.sin(t*2+1)*.015;};return g;};
/* Zephrus: three wind turbines on arms, a hexagonal frame at the waterline, six turbines underneath */
const beam=(a,b,r,g)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),o=put(new THREE.CylinderGeometry(r,r,A.distanceTo(B),10),M('#d98a2b'),0,0,0,g);
 o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.sub(A).normalize());return o;};
const rotor=(x,y,z,g)=>{const r=new THREE.Group();r.position.set(x,y,z);g.add(r);cyl(.01,.01,.26,'#1b1b1f',0,0,0,r,8);
 ['#c58ad6','#6fcf8e','#d8c25a'].forEach((c,k)=>{const q=new THREE.PlaneGeometry(.04,.24,1,16),v=q.attributes.position;
  for(let n=0;n<v.count;n++){const h=v.getY(n),b=k*Math.PI*2/3+(h+.12)*7,o=v.getX(n);v.setXYZ(n,Math.sin(b)*.075+Math.cos(b)*o,h,Math.cos(b)*.075-Math.sin(b)*o);}
  q.computeVertexNormals();put(q,M(c,{side:THREE.DoubleSide}),0,.13,0,r);});return r;};
const zephrus=()=>{const g=new THREE.Group(),f=new THREE.Group(),pale='#e6e9eb',T=[];g.add(f);
 const sea=put(new THREE.BoxGeometry(1.6,.4,1.5),M('#2a86b8',{transparent:true,opacity:.38,depthWrite:false}),0,.2,0,g);sea.castShadow=false;
 const ring=[0,1,2,3,4,5].map(i=>{const a=i*Math.PI/3;return [Math.sin(a)*.56,Math.cos(a)*.56];});
 ring.forEach(([x,z],i)=>{const [u,w]=ring[(i+1)%6];
  beam([x,.5,z],[u,.5,w],.018,f);beam([x,.42,z],[u,.42,w],.018,f);beam([0,.46,0],[x,.46,z],.018,f);
  cyl(.05,.05,.2,pale,x,.38,z,f,16);cyl(.03,.03,.02,'#3ec6b8',x,.58,z,f,12);cyl(.085,.06,.07,pale,x,.33,z,f,16);T.push(rotor(x,.07,z,f));});
 cyl(.07,.07,.14,pale,0,.4,0,f);cyl(.06,.06,.4,'#d98a2b',0,.54,0,f);cyl(.07,.07,.24,pale,0,.94,0,f);
 [0,1,2].forEach(i=>{const a=i*Math.PI*2/3+.5,x=Math.sin(a)*.46,z=Math.cos(a)*.46;
  beam([0,1.12,0],[x,1.16,z],.016,f);beam([0,1.02,0],[x,1.06,z],.016,f);cyl(.045,.045,.2,pale,x,1.02,z,f,16);T.push(rotor(x,1.22,z,f));});
 g.tick=(t,dt)=>{T.forEach((r,i)=>r.rotation.y+=dt*(i<6?1.6:3));f.position.y=Math.sin(t*1.5)*.012;f.rotation.z=Math.sin(t)*.015;};return g;};
/* the project table stands in the middle and faces the visitor */
cur='projects';
const PT=new THREE.Group();PT.position.set(.3,0,.3);PT.rotation.y=Math.PI/4;scene.add(PT);
box(3.9,.62,1.6,'#8c5a3c',0,0,0,PT).userData.edge=true;
box(4.3,.1,2,'#fbf7ef',0,.62,0,PT).userData.edge=true;
const models=[[parking,-1.04],[zephrus,1.04]].map(([f,x])=>{const g=f();g.position.set(x,.72,0);g.scale.setScalar(1.18);PT.add(g);return g;});

/* trophy wall, the IOAI medal is in the middle at the top */
cur='awards';
box(.05,3,4.5,'#6b4430',-6.95,0,-1.8);
[-4.05,-2.62,-.98,.45].forEach(z=>box(.6,z<-4||z>0?3:1.85,.08,'#8c5a3c',-6.65,0,z));
[.15,1,1.85].forEach(y=>box(.6,.06,4.5,'#8c5a3c',-6.65,y,-1.8));box(.6,.06,4.58,'#8c5a3c',-6.65,2.97,-1.8);
const metal=c=>M(c,{metalness:.15,roughness:.35});
const cup=(c,y,z,k)=>{box(.24*k,.08*k,.24*k,'#3a2a20',-6.6,y,z);cyl(.045*k,.045*k,.12*k,metal(c),-6.6,y+.08*k,z);cyl(.18*k,.08*k,.3*k,metal(c),-6.6,y+.2*k,z);};
cup(gold,1.91,-3.35,1.5);cup(gold,1.91,-.25,1.5);
[-3.35,-1.8,-.25].forEach(z=>cup(silver,1.06,z,1.25));cup(silver,.21,-3.35,1.25);
const md=cyl(.36,.36,.07,metal(bronze),-6.5,2.4,-1.8,null,32);md.rotation.z=Math.PI/2;md.position.y=2.42;
box(.3,.1,.8,'#3a2a20',-6.6,1.91,-1.8);
[['#e4572e',.42],['#3ec6b8',.36],['#f2c14e',.4],['#e4572e',.34]].forEach(([c,h],i)=>box(.34,h,.11,c,-6.6,.21,-.55+i*.14));
box(.4,.34,.5,'#6d7f8c',-6.6,.21,-1.8);

/* door */
cur='contact';
box(1.6,2.9,.15,'#f2e6d0',5.2,0,-6.98);
box(1.3,2.7,.12,'#e4572e',5.2,0,-6.9);
ball(.07,metal(gold),4.7,1.3,-6.8);
box(1.4,.03,.8,'#7a5c3e',5.2,0,-6.2);
cur=null;

/* player */
const P=new THREE.Group();P.position.set(2.7,0,3.2);scene.add(P);
const bod=new THREE.Group();P.add(bod);
cyl(.3,.36,.55,'#ff8a3d',0,.18,0,bod);
ball(.32,'#fff3e3',0,1,0,bod);
box(.44,.16,.12,'#1d2b36',0,.92,.3,bod);
ball(.04,eyeM,-.09,1,.37,bod);ball(.04,eyeM,.09,1,.37,bod);
cyl(.02,.02,.18,'#1d2b36',0,1.28,0,bod);ball(.06,'#ff8a3d',0,1.5,0,bod);
box(.16,.18,.22,'#1d2b36',-.14,0,.03,bod);box(.16,.18,.22,'#1d2b36',.14,0,.03,bod);

/* station rings, labels, click marker */
const rings=S.map(s=>{const r=new THREE.Mesh(new THREE.RingGeometry(.5,.66,40),new THREE.MeshBasicMaterial({color:'#ff8a3d',transparent:true,opacity:.9}));r.rotation.x=-Math.PI/2;r.position.set(s.spot[0],.08,s.spot[1]);scene.add(r);return r;});
const LB=$('#labels');
const lbls=S.map(s=>{const d=document.createElement('div');d.className='lbl';d.textContent=s.name;LB.appendChild(d);return d;});
const mk=new THREE.Mesh(new THREE.RingGeometry(.2,.3,32),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0}));
mk.rotation.x=-Math.PI/2;scene.add(mk);

/* collisions */
const OB=[[-7,-6.2,2.5,5.7],[-7,-6.3,-4.1,.5],[-5.3,-1.9,-7,-5.7],[-.55,2.55,-7,-5.5],[.3,1.7,-5.2,-4.6],[4.6,6,-.5,.9]];
const atTable=(x,z)=>{const a=x-.3,b=z-.3;return Math.abs(a-b)<3.6&&Math.abs(a+b)<1.95;};
/* styles.js can swap the walking area, half is its size from the middle */
let area=null,half=6.5;
const free=(x,z)=>area?area(x,z):x>-6.4&&x<half+.1&&z>-6.4&&z<half+.1&&!atTable(x,z)&&!OB.some(o=>x>o[0]-.35&&x<o[1]+.35&&z>o[2]-.35&&z<o[3]+.35);
const clear=(a,b)=>{const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.15);for(let i=1;i<=n;i++)if(!free(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;return true;};
/* shortest walk on a grid of half steps, then straightened */
const plan=(from,to)=>{
 if(free(to.x,to.z)&&clear(from,to))return [to];
 const N=half*4+1,at=k=>({x:(k%N)*.5-half,z:(k/N|0)*.5-half}),near=p=>{let b=-1,d=1e9;for(let k=0;k<N*N;k++){const q=at(k),e=Math.hypot(q.x-p.x,q.z-p.z);if(e<d&&free(q.x,q.z)){d=e;b=k;}}return b;};
 const s=near(from),g=near(to),prev=new Map([[s,-1]]),cost=new Map([[s,0]]),todo=[s];
 while(todo.length){todo.sort((a,b)=>cost.get(b)-cost.get(a));const k=todo.pop();if(k===g)break;const i=k%N,j=k/N|0;
  for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const u=i+a,v=j+b,n=v*N+u;if((!a&&!b)||u<0||v<0||u>=N||v>=N||!clear(at(k),at(n)))continue;const e=cost.get(k)+Math.hypot(a,b);if(e<(cost.has(n)?cost.get(n):1e9)){cost.set(n,e);prev.set(n,k);if(!todo.includes(n))todo.push(n);}}}
 if(!prev.has(g))return [to];
 const way=[];for(let k=g;k!==-1;k=prev.get(k))way.unshift(at(k));if(free(to.x,to.z))way.push(to);
 const out=[];let p=from,i=0;while(i<way.length){let j=way.length-1;while(j>i&&!clear(p,way[j]))j--;out.push(p=way[j]);i=j+1;}return out;};

/* piano: sound comes from the page script, the 3D keys move here */
const wkT=new Array(14).fill(0);
const note=i=>{const b=document.querySelector(`.keys button[data-n="${i}"]`);if(b){b.classList.add('on');setTimeout(()=>b.classList.remove('on'),180);}window.playNote(i);};
window.onNote=i=>{if(i<14)wkT[i]=.2;};
const tune=()=>window.playTune(note);

/* UI state */
let open=null,near=null,extra=null,introOn=!inRoom(),target=null,pending=null,path=[],spin=0,stuck=0;
const visited=new Set();
const panel=$('#panel'),pbody=$('#pbody'),prompt=$('#prompt'),toastEl=$('#toast');
let toastT=0;const toast=m=>{toastEl.textContent=m;toastEl.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>toastEl.classList.remove('show'),3800);};
const updPrompt=()=>{
 if((extra||near!==null)&&open===null&&!introOn){prompt.hidden=false;prompt.classList.toggle('odd',!!(extra&&extra.odd));prompt.innerHTML=extra?`${extra.label}<i>E</i>`:`Open <b>${S[near].name}</b><i>E</i>`;}
 else prompt.hidden=true;
};
const openP=i=>{
 if(typeof i==='function'){target=null;pending=null;i();return;}
 open=i;target=null;pending=null;
 const s=S[i],nx=S[i+1];pbody.innerHTML=s.html+(nx?`<button class="btn next" id="next">Next, ${nx.name}</button>`:'');panel.classList.add('open');panel.scrollTop=0;updPrompt();
 if(!visited.has(s.id)){
  visited.add(s.id);rings[i].material.color.set(window.room3D.seen||'#3ec6b8');lbls[i].classList.add('done');
  $('#count').textContent=`Explored ${visited.size}/${S.length}`;
  if(visited.size===S.length)setTimeout(()=>toast('You explored everything. Thanks for visiting!'),400);
 }
 pbody.querySelectorAll('.keys button').forEach(b=>{b.addEventListener('pointerdown',ev=>{ev.preventDefault();note(+b.dataset.n);});b.addEventListener('click',ev=>{if(!ev.detail)note(+b.dataset.n);});});
 if(nx)$('#next').addEventListener('click',()=>{closeP();go(nx.spot[0],nx.spot[1],i+1);});
 const tn=$('#tune');if(tn)tn.addEventListener('click',tune);
 const wb=$('#wake');if(wb)wb.addEventListener('click',()=>{spin=1.6;});
 $('#close').focus({preventScroll:true});
};
const closeP=()=>{window.stopTune();panel.classList.remove('open');open=null;updPrompt();};
$('#close').addEventListener('click',closeP);
/* the button does the closest thing: something from styles.js, like the swing, or a section */
const act=()=>{if(extra)extra.run();else if(near!==null)openP(near);};
prompt.addEventListener('click',act);
/* page view or room: the page script calls this on every switch */
let greeted=false;const W4=()=>window.room3D||{};
window.setRoom=on=>{
 introOn=!on;target=null;pending=null;closeP();
 rings.forEach(r=>r.visible=on);
 if(on&&!greeted){greeted=true;setTimeout(()=>toast(matchMedia('(pointer:coarse)').matches?'Tap the floor or an object to walk, pinch to zoom':'Walk to a glowing ring, then press E'),900);setTimeout(()=>{if(!introOn&&open===null&&W4().hint)W4().hint();},6500);}
};

/* keyboard */
const K={},map={arrowup:'u',w:'u',arrowdown:'d',s:'d',arrowleft:'l',a:'l',arrowright:'r',d:'r'};
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key.toLowerCase();
 if(introOn)return;
 const onBtn=e.target.closest&&e.target.closest('button,a');
 if(open!==null){
  if(S[open].id==='music'){const i='asdfghjk'.indexOf(k);if(i>=0&&!e.repeat)note(i);}
  if(k==='escape')closeP();
  return;
 }
 if(map[k]){K[map[k]]=true;e.preventDefault();}
 if((k==='e'||((k==='enter'||k===' ')&&!onBtn))){e.preventDefault();if(!e.repeat)act();}
 if(k==='+'||k==='=')setZoom(userZoom/1.2);
 if(k==='-'||k==='_')setZoom(userZoom*1.2);
 if(k==='0')setZoom(1);
 if(k==='escape'){if(window.room3D.ride)window.room3D.ride.off();else location.hash='top';}
});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(map[k])K[map[k]]=false;});
addEventListener('blur',()=>{for(const k in K)K[k]=false;});

/* click / tap to walk */
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),hit=new THREE.Vector3();
const go=(x,z,i)=>{const r=window.room3D.ride;if(r&&r.keep)return;if(r)r.off();path=plan({x:P.position.x,z:P.position.z},{x,z});target=path.shift();pending=i;stuck=0;mk.position.set(x,.09,z);mk.scale.set(1,1,1);mk.material.opacity=.9;};
/* zoom: buttons, mouse wheel or trackpad, and two fingers */
$('#zin').addEventListener('click',()=>setZoom(userZoom/1.3));
$('#zout').addEventListener('click',()=>setZoom(userZoom*1.3));
R.domElement.addEventListener('wheel',e=>{
 if(introOn)return;
 e.preventDefault();
 const d=e.deltaY*(e.deltaMode===1?16:1);
 setZoom(userZoom*Math.exp(Math.max(-150,Math.min(150,d))*(e.ctrlKey?.01:.0014)));
},{passive:false});
const touches=new Map();let pinch=null;
const spread=()=>{const [a,b]=[...touches.values()];return Math.hypot(a.x-b.x,a.y-b.y)||1;};
addEventListener('pointermove',e=>{
 if(!touches.has(e.pointerId))return;
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pinch&&touches.size===2)setZoom(pinch.zoom*pinch.spread/spread());
});
const lift=e=>{touches.delete(e.pointerId);if(touches.size<2)pinch=null;};
addEventListener('pointerup',lift);addEventListener('pointercancel',lift);
R.domElement.addEventListener('pointerdown',e=>{
 if(introOn)return;
 if(e.pointerType==='touch'){
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  /* a second finger means zoom, so forget the walk that the first finger started */
  if(touches.size===2){pinch={zoom:userZoom,spread:spread()};target=null;pending=null;mk.material.opacity=0;}
  if(touches.size>1)return;
 }
 if(open!==null){closeP();return;}
 ndc.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);
 ray.setFromCamera(ndc,cam);
 const h=ray.intersectObjects(picks.filter(o=>!o.userData.run||o.userData.on()),false)[0];
 if(h&&h.object.userData.run){const [x,z]=h.object.userData.spot;go(x,z,h.object.userData.run);return;}
 if(h){const i=S.findIndex(s=>s.id===h.object.userData.st);go(S[i].spot[0],S[i].spot[1],i);return;}
 if(ray.ray.intersectPlane(plane,hit)){
  if(area){const d=Math.hypot(hit.x,hit.z),k=d>half?half/d:1;go(hit.x*k,hit.z*k,null);}
  else go(Math.max(-6.3,Math.min(half,hit.x)),Math.max(-6.3,Math.min(half,hit.z)),null);}
});

/* measure the labels again once the fonts have loaded */
if(document.fonts)document.fonts.ready.then(()=>{lbls[0].w=0;});

/* loop */
const F=new THREE.Vector3(-1,0,-1).normalize(),RT=new THREE.Vector3(1,0,-1).normalize();
const mv=new THREE.Vector3(),want=new THREE.Vector3(),pv=new THREE.Vector3(),look=new THREE.Vector3(1,.8,1);
/* the middle of the place we are in, styles.js can move it */
const ZERO=new THREE.Vector3();
const camR=new THREE.Vector3().copy(P.position).addScaledVector(OFF,zoom),camP=new THREE.Vector3(),foc=new THREE.Vector3(),mid=new THREE.Vector3(0,.4,0),lk=new THREE.Vector3();
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let m=introOn?0:1,wait=1;
const clock=new THREE.Clock();
let t=0,yaw=0,ld=true;
const step=()=>{
 requestAnimationFrame(step);
 const dt=Math.min(clock.getDelta(),.05);
 if(introOn&&m===0&&!window.stageSeen())return;
 t+=dt;
 m=calm?(introOn?0:1):Math.max(0,Math.min(1,m+(introOn?-dt:dt)/1.5));
 /* on the page the little robot wanders by itself */
 if(introOn&&!calm&&!target){wait-=dt;if(wait<0){wait=1.5+Math.random()*3;const x=-5+Math.random()*10,z=-4+Math.random()*9;if(free(x,z)){path=plan({x:P.position.x,z:P.position.z},{x,z});target=path.shift();}}}
 let ix=0,iz=0;
 if(open===null&&!introOn){ix=(K.r?1:0)-(K.l?1:0);iz=(K.u?1:0)-(K.d?1:0);}
 const W3=window.room3D;if(W3.ride&&W3.ride.steer)W3.ride.steer=[ix,iz];if(W3.ride&&(introOn||((ix||iz)&&!W3.ride.keep)))W3.ride.off();
 if(W3.ride){target=null;pending=null;yaw=P.rotation.y;mv.set(0,0,0);}
 else if(ix||iz){target=null;pending=null;mv.copy(F).multiplyScalar(iz).addScaledVector(RT,ix).normalize();}
 else if(target){
  const dx=target.x-P.position.x,dz=target.z-P.position.z,d=Math.hypot(dx,dz);
  if(d<.1&&path.length)target=path.shift();
  else if(d<.1){target=null;mv.set(0,0,0);if(pending!==null){const p=pending;pending=null;openP(p);}}
  else mv.set(dx/d,0,dz/d);
 } else mv.set(0,0,0);
 const moving=mv.x!==0||mv.z!==0;
 if(moving){
  const sp=(introOn?2:W3.speed||4.2)*dt,ox=P.position.x,oz=P.position.z;
  const nx=ox+mv.x*sp;if(free(nx,oz))P.position.x=nx;
  const nz=oz+mv.z*sp;if(free(P.position.x,nz))P.position.z=nz;
  const moved=Math.hypot(P.position.x-ox,P.position.z-oz);
  if(target&&moved<sp*.3){stuck+=dt;if(stuck>.25){const p=pending;target=null;pending=null;stuck=0;if(p!==null)openP(p);}}
  else stuck=0;
  let da=Math.atan2(mv.x,mv.z)-yaw;da=Math.atan2(Math.sin(da),Math.cos(da));yaw+=da*Math.min(1,dt*12);P.rotation.y=yaw;
 }
 if(moving)W3.face=null;
 else if(W3.face!=null&&!W3.ride){const da=Math.atan2(Math.sin(W3.face-yaw),Math.cos(W3.face-yaw));yaw+=da*Math.min(1,dt*8);P.rotation.y=yaw;}
 bod.position.y=moving?Math.abs(Math.sin(t*11))*.09:bod.position.y*.8;
 bod.rotation.z=moving?Math.sin(t*11)*.06:0;

 let ni=null,nd=1.5;
 S.forEach((s,i)=>{const d=Math.hypot(s.spot[0]-P.position.x,s.spot[1]-P.position.z);if(d<nd){nd=d;ni=i;}});
 const ex=W3.act&&!introOn&&open===null?W3.act(ni===null?9:nd):null;
 if(ni!==near||(ex&&ex.id)!==(extra&&extra.id)){near=ni;extra=ex;updPrompt();}
 rings.forEach((r,i)=>{const k=1+Math.sin(t*3+i)*.08+(i===near?.18:0);r.scale.set(k,k,k);});
 if(mk.material.opacity>0){mk.material.opacity=Math.max(0,mk.material.opacity-dt*1.5);mk.scale.multiplyScalar(1+dt*.8);}

 hd.rotation.y=Math.sin(t*1.3)*.6;
 antM.emissiveIntensity=Math.sin(t*6)>0?1.4:.2;
 if(spin>0){spin-=dt;rob.rotation.y+=dt*9;rob.position.y=1.2+Math.abs(Math.sin(t*14))*.08;}
 else{rob.rotation.y=.35;rob.position.y=1.2;}
 gear.rotation.z+=dt*.8;
 models.forEach(m=>m.tick(t,dt));
 scrM.emissiveIntensity=.55+Math.sin(t*2)*.1;
 wk.forEach((k,i)=>{if(wkT[i]>0){wkT[i]-=dt;k.position.y=.99;}else k.position.y=1.02;});

 /* zooming out moves the view from the robot towards the middle of the room */
 foc.copy(W3.ride?W3.ride.at:P.position).lerp(W3.near||W3.home||ZERO,Math.min(1,Math.max(0,userZoom-1)/(ZMAX-1)));if(W3.pan)foc.add(W3.pan);
 want.copy(foc).addScaledVector(OFF,zoom*userZoom);
 const cut=W3.cut;W3.cut=false;
 camR.lerp(want,cut?1:1-Math.exp(-dt*4));
 look.lerp(pv.set(foc.x,.8+Math.max(0,Math.min(.9,userZoom-1))*2.4,foc.z),cut?1:1-Math.exp(-dt*6));
 {const w=innerWidth,h=innerHeight,A=w/h,wide=A>1,e=m*m*(3-2*m);
 const D=Math.max((window.room3D.wide||20)/((wide?.53:1.02)*.6887*A),wide?25:22),a=Math.PI/4+(calm?0:Math.sin(t*.16)*.12);
 camP.set(Math.cos(a)*.8,.6,Math.sin(a)*.8).multiplyScalar(D);{const c=W3.home||ZERO;camP.x+=c.x;camP.z+=c.z;mid.set(c.x,.4,c.z);}
 cam.position.lerpVectors(camP,camR,e);cam.lookAt(lk.lerpVectors(mid,look,e));
 cam.setViewOffset(w,h,wide?-w*.205*(1-e):0,(wide?-.03:-.21)*h*(1-e),w,h);}
 LB.style.opacity=m;

 /* small labels when a narrow screen shows the whole room */
 const tiny=innerWidth<=640&&userZoom>1.25;
 if(tiny!==LB.classList.contains('tiny')||!lbls[0].w){LB.classList.toggle('tiny',tiny);lbls.forEach(el=>{el.style.display='';const b=el.getBoundingClientRect();el.w=b.width;el.h=b.height;});}
 const shown=[];
 S.forEach((s,i)=>{
  pv.set(s.lbl[0],s.lbl[1],s.lbl[2]).project(cam);
  const el=lbls[i];
  const lx=(pv.x*.5+.5)*innerWidth,ly=(-pv.y*.5+.5)*innerHeight;
  /* hide labels that would sit on the title or the buttons */
  if(pv.z>1||(ly-el.h<70&&(lx-el.w/2<190||lx+el.w/2>innerWidth-150))){el.style.display='none';return;}
  el.style.display='';
  shown.push({el,x:lx,y:ly,y0:ly});
 });
 /* the lowest label stays, any label it would cover slides up above it */
 shown.sort((p,q)=>q.y0-p.y0).forEach((p,i)=>{
  for(let j=0;j<i;j++){const q=shown[j];if(Math.abs(p.x-q.x)<(p.el.w+q.el.w)/2+4&&Math.abs(p.y-q.y)<p.el.h+3){p.y=q.y-p.el.h-3;j=-1;}}
  p.el.up=(p.el.up||0)+((p.y0-p.y)-(p.el.up||0))*Math.min(1,dt*10);
  /* whole screen pixels only, or the letters look smeared */
  const r=devicePixelRatio||1,snap=v=>Math.round(v*r)/r;
  p.el.style.transform=`translate(${snap(p.x-p.el.w/2)}px,${snap(p.y0-p.el.up-p.el.h)}px)`;
 });

 /* styles.js can take over the drawing */
 if(window.room3D.draw)window.room3D.draw(t,dt);else R.render(scene,cam);
 if(ld){$('#stage').classList.add('on');ld=null;}
};
const walkOn=(f,h,far)=>{area=f;half=h||6.5;zfar=far||1.9;size();target=null;pending=null;path=[];if(!free(P.position.x,P.position.z))P.position.set(2.7,0,3.2);};
window.room3D={THREE,walkOn,OB,atTable,build:[parking,zephrus],scene,R,cam,bod,S,picks,table:PT,rings,sun,lamp,glow,glowing:[scrM,eyeM,antM],calm,setZoom,toast,free,clear,plan,zoomNow:()=>userZoom,busy:()=>!!target||open!==null,remeasure:()=>{lbls[0].w=0;}};
window.setRoom(!introOn);
step();
};

/* the 3D room only opens on my own website, on my computer, and in Google Translate */
const MINE=/^((.+\.)?chonfengqi\.com|(.+\.)?chonfengqi\.pages\.dev|cfq0905\.github\.io|chonfengqi-com\.translate\.goog|localhost|127\.0\.0\.1|)$/.test(location.hostname);
if(!MINE)document.querySelector('.end').insertAdjacentHTML('beforeend','<p class="copy">This is a copy. The real website is <a href="https://chonfengqi.com/">chonfengqi.com</a>.</p>');
try{if(!MINE)throw new Error('This is a copy, the real website is https://chonfengqi.com');if(!window.THREE)throw new Error('no three');run(window.THREE);}catch(e){console.error(e);document.body.classList.add('no3d');if(inRoom())location.hash='top';}
}
