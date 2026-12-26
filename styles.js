/*
© 2026 Chon Feng Qi, https://chonfengqi.com. All rights reserved.
People and AI are welcome to read this website and to tell others about me.
Please don't copy or rebuild its design, code, 3D room or pictures without my permission.
*/
/* The two looks of the 3D room. room.js builds the bright room, this file adds the wall signs, the seaside around it, and for dark mode the neon colours and the city. */
{
const room=window.room3D;
if(room&&room.scene){
const {THREE,scene,R,cam,bod,rings,sun,lamp,glow,glowing,calm}=room;
const inRoom=()=>location.hash==='#room';
const head=h=>document.head.insertAdjacentHTML('beforeend',h);
head('<link rel="stylesheet" href="styles.css">');
/* helpers */
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,pick=a=>a[rnd()*a.length|0];
const canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c;};
const tex=(c,crisp,rx,ry)=>{const t=new THREE.CanvasTexture(c);if(crisp){t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;}t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||1);return t;};
const basic=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c},o||{}));
const add=(geo,m,x,y,z,par)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);(par||scene).add(o);return o;};
const box=(w,h,d,m,x,y,z,par)=>add(new THREE.BoxGeometry(w,h,d),m,x,y+h/2,z,par);
const meshes=[];scene.traverse(o=>{if(o.isMesh)meshes.push({o,hex:'#'+o.material.color.getHexString(),g:o.geometry.parameters||{}});});
const find=(hex,test)=>meshes.filter(m=>m.hex===hex&&(!test||test(m.g,m.o)));
const floor=find('#d9a066',g=>g.width===14)[0].o,floorLines=find('#c48a52',g=>g.depth===14),wallB=find('#3b5878')[0].o,wallL=find('#34506e')[0].o;
const rug=[3,2.4,1.8].map(r=>meshes.find(m=>m.g.radiusTop===r).o),bean=meshes.find(m=>m.g.radius===.75).o;
const pane=find('#bfe5f8')[0].o,clouds=meshes.filter(m=>m.o.material.isMeshBasicMaterial&&m.hex==='#ffffff'&&m.g.radius),sunny=meshes.find(m=>m.o.material.isMeshBasicMaterial&&m.hex==='#ffd35c').o;
const hemi=scene.children.find(o=>o.isHemisphereLight);
const outside=new THREE.Group();scene.add(outside);
/* walls, floor and window: dark mode keeps them, on the island they are gone */
const shell=scene.children.filter(o=>o.isMesh&&!o.userData.st&&o!==bean&&o.geometry.type!=='RingGeometry');
const ticks=[];
/* full screen pass */
const flat=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),qs=new THREE.Scene();quad.frustumCulled=false;qs.add(quad);
const pass=(u,fs)=>new THREE.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;'+fs});
const blit=(m,to)=>{quad.material=m;R.setRenderTarget(to);R.render(qs,flat);};
const fonts=(url,list)=>{head(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${url}&display=swap">`);setTimeout(()=>Promise.all(list.map(f=>document.fonts.load(f))).then(room.remeasure,()=>{}),600);setTimeout(room.remeasure,2500);};

const CY='#00e5ff',PK='#ff2a8a',YE='#fcee0a',RD='#ff3b3b',GR='#4dff9d',NIGHT='#0a0c1e';
/* section names as signs, fixed flat on the wall (or above the table) so they follow its angle */
const edge={about:CY,awards:YE,projects:CY,experience:GR,music:PK,contact:RD},poles=[],signs=[];
let dark=false;
/* while the island turns into the city, morph holds what already changed. parts are the pieces that move then */
let morph=null;const parts={},play={mood:0},nightFor=id=>dark&&!(morph&&(morph.back?morph.worn.has(id):!morph.worn.has(id)));
const seen=()=>dark?'#5d6a9c':'#3ec6b8',been=r=>'#'+r.material.color.getHexString()===seen();
/* they grow when seen from far away */
const signSize=()=>inRoom()?Math.max(1.22,Math.min(1.9,37*cam.position.length()/innerHeight)):1.22;
rings.forEach((ring,i)=>{
 const s=room.S[i],k=canvas(1024,176,()=>{}),t=new THREE.CanvasTexture(k);t.anisotropy=R.capabilities.getMaxAnisotropy();
 const o=new THREE.Mesh(new THREE.PlaneGeometry(4,.6875),basic('#ffffff',{map:t,transparent:true,alphaTest:.05,fog:false}));
 let was;
 const draw=()=>{const q=k.getContext('2d'),v=was=been(ring),dark=nightFor(s.id);q.clearRect(0,0,1024,176);q.font=dark?'700 112px "Chakra Petch",Arial,sans-serif':'600 114px Gabarito,Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';
  const w=q.measureText(s.name).width+84,x=512-w/2;
  /* by day a visited sign turns sea green, at night it goes dim */
  q.fillStyle=dark?'#080a1a':v?'#2b6467':'#80502f';
  if(dark){q.fillRect(x,6,w,164);q.strokeStyle=edge[s.id];q.lineWidth=8;q.strokeRect(x+4,10,w-8,156);}
  else{const r=22,y=6,h=164;q.beginPath();q.moveTo(x+r,y);q.arcTo(x+w,y,x+w,y+h,r);q.arcTo(x+w,y+h,x,y+h,r);q.arcTo(x,y+h,x,y,r);q.arcTo(x,y,x+w,y,r);q.fill();
   q.globalAlpha=.16;q.strokeStyle='#2c1708';q.lineWidth=4;[40,86,130].forEach((g,n)=>{q.beginPath();q.moveTo(x+16,g);q.bezierCurveTo(x+w*.3,g-9+n*5,x+w*.6,g+10-n*4,x+w-16,g);q.stroke();});q.globalAlpha=1;q.strokeStyle='#f6e6c6';q.lineWidth=5;q.strokeRect(x+15,y+15,w-30,h-30);}
  q.fillStyle=dark?'#f2f6ff':'#fff6e2';
  q.fillText(s.name,512,94);t.needsUpdate=true;};
 if(s.id==='projects'){o.position.set(0,2.98,-.8);room.table.add(o);[-.8,.8].forEach(x=>poles.push(box(.05,2,.05,new THREE.MeshStandardMaterial({color:'#8c5a3c'}),x,.72,-.84,room.table)));}
 else if(s.lbl[0]<-6.5){o.position.set(-6.88,3.84,s.lbl[2]);o.rotation.y=Math.PI/2;scene.add(o);}
 else{o.position.set(s.lbl[0],3.84,-6.88);scene.add(o);}
 o.userData.st=s.id;room.picks.push(o);
 const y=o.position.y;
 /* once visited, a sign goes dim at night and sea green by day */
 signs.push({draw,tick:()=>{const z=signSize();o.scale.setScalar(dark?z:z*.9);o.position.y=y+(z-1.22)*.5+(dark?0:.08);const v=been(ring);if(v!==was)draw();o.material.color.setScalar(dark&&v?.5:1);}});
});
/* everything of one section moves together. In dark mode the groups stay where room.js built them */
const spots={};['about','awards','experience','music','contact'].forEach(id=>{const g=spots[id]=new THREE.Group();scene.children.filter(o=>o.userData.st===id||(o.isGroup&&o.children.some(k=>k.userData.st===id))).forEach(o=>g.add(o));scene.add(g);});
const drawSigns=()=>signs.forEach(s=>s.draw());
/* the screen above the workbench shows a few lines of code */
const code=canvas(520,270,(q,w,h)=>{q.fillStyle='#071a1a';q.fillRect(0,0,w,h);const L=[[0,'for robot in class:',GR],[1,'robot.learn("Python")','#d9fff0'],[1,'robot.build()','#d9fff0'],[1,'if robot.works():','#d9fff0'],[2,'celebrate()',YE]];q.font='600 34px Consolas,monospace';L.forEach(([a,s,c],i)=>{q.fillStyle=c;q.fillText(s,28+a*44,56+i*46);});});
add(new THREE.PlaneGeometry(2.5,1.25),basic('#ffffff',{map:tex(code)}),-3.6,2.625,-6.92,spots.experience);

const cyber=()=>{
 fonts('family=Chakra+Petch:wght@400;600;700',['600 15px "Chakra Petch"','700 30px "Chakra Petch"']);
scene.background=new THREE.Color(NIGHT);scene.fog=new THREE.Fog(NIGHT,30,72);
 /* the fog starts behind the room, however far the visitor zooms out */
 ticks.push(()=>{const d=cam.position.length();scene.fog.near=d+8;scene.fog.far=d+50;});
 hemi.color.set('#8a9cff');hemi.groundColor.set('#2a1040');hemi.intensity=.5;sun.color.set('#9fb4ff');sun.intensity=.32;
 lamp.intensity=glow.intensity=0;
 [[CY,-5.2,2.7,4.1,.8],[YE,-5,3,-1.8,.9],[GR,-3.6,3,-4.8,.8],[PK,1,3,-4.6,1.3],[RD,5.2,2.5,-5.2,.9],[CY,1.6,3,1.6,.8],['#b04dff',7.2,3.2,6.8,.9]].forEach(([c,x,y,z,i])=>{const l=new THREE.PointLight(c,i,7);l.position.set(x,y,z);scene.add(l);});
 const col={'#8c5a3c':'#2a3052','#6b4430':'#1b2040','#c79a63':'#1c2140','#f2e6d0':'#262c4e','#fbf7ef':'#232949','#6d7f8c':'#2c3357','#4a5864':'#1b2040','#1b1b1f':'#12142a','#26262b':'#1c2042','#3a2a20':'#1a1d38','#7a5c3e':'#1a1d38','#cfd8dc':'#4a5484','#e4572e':'#e8246f','#3ec6b8':'#12c4e0','#f2c14e':'#f2dc12','#ff8a3d':'#ff8a1f','#e9eef0':'#c9d3ff','#fff3e3':'#dfe6ff','#66758a':'#2b3154','#7dbb74':'#1d7a6a','#4b9457':'#0fb58f','#5da862':'#14d1a0','#5fae5a':'#14c896','#4e9a4a':'#0fae84'};
 meshes.forEach(({o,hex})=>{if(o.material.isMeshBasicMaterial||glowing.includes(o.material))return;const m=o.material.clone();if(col[hex])m.color.set(col[hex]);m.roughness=Math.min(m.roughness,.5);
  /* trophies, models and the robot shine a little by themselves, so they stand out at night */
  const lift=m.metalness===.15?.45:bod.getObjectById(o.id)?.3:o.userData.st==='projects'&&!o.userData.edge?.4:0;if(lift){m.emissive.copy(m.color);m.emissiveIntensity=lift;}o.material=m;});
 {const l=new THREE.PointLight('#cfe0ff',.75,3.2);l.position.set(.9,2,.9);scene.add(l);l.position.set(0,2.3,.8);bod.add(l);}
 glowing[0].emissive.set(CY);glowing[1].emissive.set(CY);

 /* dark floor with the neon lights reflected in it */
 const tile=canvas(1024,1024,q=>{q.fillStyle='#05060f';q.fillRect(0,0,1024,1024);
  const at=(x,z)=>[(x+7)/18*1024,(z+7)/18*1024],spot=(x,z,r,c,sx)=>{const [a,b]=at(x,z);q.save();q.translate(a,b);q.scale(sx||1,1);const g=q.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(-r,-r,r*2,r*2);q.restore();};
  q.globalCompositeOperation='lighter';spot(-5.8,4.1,230,'rgba(0,190,230,.45)',.8);spot(-5.7,-1.8,260,'rgba(220,200,0,.36)',.8);spot(-3.6,-5.2,250,'rgba(40,220,130,.36)',1.1);spot(1,-5,270,'rgba(230,20,120,.5)',1.1);spot(5.2,-5.5,190,'rgba(240,40,40,.5)',.8);spot(.3,.3,300,'rgba(0,190,230,.34)');
  spot(-5.6,8.5,190,'rgba(40,220,130,.42)',.8);spot(8.7,-5.5,190,'rgba(130,80,255,.5)');spot(8.7,-.3,190,'rgba(170,50,255,.42)');spot(5.3,5.3,210,'rgba(230,20,120,.4)');spot(9.9,3.6,170,'rgba(220,200,0,.34)');spot(3.6,9.8,170,'rgba(0,190,230,.45)');
  q.globalCompositeOperation='source-over';for(let i=0;i<=18;i++){q.fillStyle='rgba(90,120,220,.28)';q.fillRect(i*56.89-1,0,2,1024);q.fillRect(0,i*56.89-1,1024,2);}});
 const dark=new THREE.MeshStandardMaterial({color:'#12152a',roughness:.5});
 floor.material=[dark,dark,new THREE.MeshStandardMaterial({color:'#1a1e38',roughness:.75,emissive:'#ffffff',emissiveMap:tex(tile),emissiveIntensity:.62}),dark,dark,dark];
 floorLines.forEach(m=>m.o.visible=false);
 /* the night house is bigger than the plain room: 18 by 18, from -7 to 11 */
 floor.scale.set(18/14,1,18/14);floor.position.x=floor.position.z=2;wallB.scale.x=wallL.scale.z=18.3/14.3;wallB.position.x=2;wallL.position.z=1.85;
 find('#f2e6d0',g=>g.width===14).forEach(m=>{m.o.scale.x=18/14;m.o.position.x=2;});find('#f2e6d0',g=>g.depth===14).forEach(m=>{m.o.scale.z=18/14;m.o.position.z=2;});
 const panels=canvas(1024,288,(q,w,h)=>{q.fillStyle='#1b2042';q.fillRect(0,0,w,h);for(let x=0;x<w;x+=128){q.fillStyle=x%256?'#1e2449':'#191d3c';q.fillRect(x+3,3,122,h-6);q.fillStyle='#10132a';q.fillRect(x,0,3,h);q.fillStyle='#2b3264';for(let k=0;k<4;k++)q.fillRect(x+12,h-60+k*9,40,3);}q.fillStyle='#10132a';q.fillRect(0,92,w,3);});
 const wall=new THREE.MeshStandardMaterial({color:'#ffffff',map:tex(panels),roughness:.55});
 wallB.material=[dark,dark,dark,dark,wall,dark];wallL.material=[wall,dark,dark,dark,dark,dark];
 /* neon tubes */
 const tube=(w,h,d,c,x,y,z,par)=>box(w,h,d,basic(c,{fog:false}),x,y,z,par);
 tube(18,.06,.06,CY,2,4.26,-6.96);tube(.06,.06,18,PK,-6.96,4.26,2);tube(18,.05,.05,CY,2,.27,-6.9);tube(.05,.05,18,PK,-6.9,.27,2);
 tube(18,.07,.07,PK,2,-.12,11.03);tube(.07,.07,18.1,CY,11.03,-.12,2);
 rug.forEach((r,i)=>{r.material=new THREE.MeshStandardMaterial({color:['#171b36','#1f2446','#171b36'][i],roughness:.6});});
 [[2.95,CY]].forEach(([r,c])=>{const o=add(new THREE.TorusGeometry(r,.035,6,72),basic(c),.3,.07,.3);o.rotation.x=Math.PI/2;});
 /* every bigger box gets a thin glowing outline in the colour of its corner */
 const em={};
 meshes.forEach(({o,g})=>{const st=o.userData.st;if(!st||(o.parent!==scene&&!o.userData.edge)||!g.width||!g.depth||Math.max(g.width,g.height,g.depth)<.6)return;o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry),em[st]=em[st]||new THREE.LineBasicMaterial({color:edge[st],transparent:true,opacity:.75})));});
 bean.material=new THREE.MeshStandardMaterial({color:'#5a1fd0',roughness:.35,emissive:'#3a0fa0',emissiveIntensity:.5});
 poles.forEach(p=>{p.material=dark;});

 /* night city through the window */
 const lights=(q,w,h,n)=>{for(let i=0;i<n;i++){q.fillStyle=pick(['#ffd98a','#8fe9ff','#ff9ccb','#fff3c8']);q.fillRect(rnd()*w,rnd()*h,3,4);}};
 pane.material=basic('#ffffff',{map:tex(canvas(256,150,(q,w,h)=>{const g=q.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1a0f45');g.addColorStop(1,'#a01f7a');q.fillStyle=g;q.fillRect(0,0,w,h);for(let x=0;x<w;x+=22){const b=40+rnd()*70;q.fillStyle='#0b0c22';q.fillRect(x,h-b,20,b);q.save();q.beginPath();q.rect(x+3,h-b+5,14,b);q.clip();lights(q,w,h,260);q.restore();}}))});
 clouds.forEach(m=>m.o.visible=false);sunny.material=basic('#ffb3dc');
 /* name sign on top of the wall */
 const nameSign=new THREE.Group();scene.add(nameSign);
 const sign=canvas(1024,150,(q,w,h)=>{q.font='700 118px "Chakra Petch",Arial,sans-serif';});
 const st=tex(sign),drawSign=()=>{const q=sign.getContext('2d');q.clearRect(0,0,1024,150);q.font='700 112px "Chakra Petch",Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillStyle=YE;q.fillText('CHON FENG QI',512,80);st.needsUpdate=true;};
 drawSign();setTimeout(drawSign,1500);setTimeout(drawSign,4000);
 add(new THREE.PlaneGeometry(7.2,1.05),basic('#ffffff',{map:st,transparent:true,fog:false}),3.2,4.98,-7.05,nameSign);
 ticks.push(()=>{nameSign.position.y=(signSize()-1.22)*1.45;});
 [.1,6.3].forEach(x=>box(.08,1.75,.08,dark,x,3.3,-7.15,nameSign));

 /* the city below: towers with lit windows, signs, flying cars and rain */
 const face=canvas(128,512,(q,w,h)=>{q.fillStyle='#0c0e24';q.fillRect(0,0,w,h);for(let y=6;y<h;y+=16)for(let x=8;x<w-8;x+=16){const r=rnd();q.fillStyle=r<.2?'#ffd27a':r<.32?'#63dcff':r<.4?'#ff6fb5':'#151938';q.fillRect(x,y,10,8);}});
 const side=basic('#ffffff',{map:tex(face)}),roof=basic('#141735'),B=[];
 /* the flying car follows this road through the air, and no tower stands in its way */
 play.way=new THREE.CatmullRomCurve3([[12.9,.35,3.6],[15.5,1.5,3.6],[21,2.2,1],[26,.5,-8],[23,1,-19],[12,4,-26],[-2,5,-24],[-15,3,-25],[-25,1,-17],[-28,2.5,-3],[-25,0,10],[-19,-2,20],[-8,-1,19.5],[6,1.5,18],[16,1.4,16],[20.5,1.6,10],[17,1.4,5.6],[12.9,.35,3.6]].map(a=>new THREE.Vector3(...a)));const road=play.way.getSpacedPoints(150),onRoad=(a,b)=>road.some(p=>Math.hypot(p.x-a,p.z-b)<3.5);
 for(let x=-10;x<=10;x++)for(let z=-10;z<=10;z++){const a=x*4.6+(rnd()-.5),b=z*4.6+(rnd()-.5);if((a>-10&&a<15&&b>-10&&b<15)||onRoad(a,b))continue;const back=a<-9||b<-9,d=Math.max(Math.abs(a),Math.abs(b));if(rnd()<.12||(a>22&&b>22))continue;B.push([a,b,back?-7+rnd()*8+(d>20?3:0):-15+rnd()*7]);}
 const city=new THREE.InstancedMesh(new THREE.BoxGeometry(3.3,26,3.3),[side,side,roof,roof,side,side],B.length),mt=new THREE.Matrix4(),cc=new THREE.Color();
 B.forEach(([x,z,top],i)=>{city.setMatrixAt(i,mt.makeTranslation(x,top-13,z));const k=.55+rnd()*.45;city.setColorAt(i,cc.setRGB(k,k,k));
  if(rnd()<.34){const c=pick([CY,PK,YE,RD]),h=1.5+rnd()*2.5;if(rnd()<.5)tube(.12,h,.8,c,x+1.72,top-h-.6,z,outside);else tube(.8,h,.12,c,x,top-h-.6,z+1.72,outside);}
  if(rnd()<.3){const c=pick([CY,PK]);[-1.65,1.65].forEach(o=>{tube(3.3,.07,.07,c,x,top,z+o,outside);tube(.07,.07,3.3,c,x+o,top,z,outside);});}});
 outside.add(city);parts.city=city;parts.tops=B;
 const own=tex(face,false,4,1);const under=basic('#ffffff',{map:own});add(new THREE.BoxGeometry(17.6,26,17.6),[under,under,dark,dark,under,under],2,-13.35,2).name='tower';
 const paint=['#e8443a','#e9ecff','#f5c93c','#2bc4c4','#e8443a','#8a63f0','#f5c93c'].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.35,emissive:c,emissiveIntensity:.42})),glass=new THREE.MeshStandardMaterial({color:'#0d1836',roughness:.1,emissive:'#123a78',emissiveIntensity:.8});
 /* a flying car: a sharp wedge with a glass canopy, tail fins, four hover rings and two jets. The front is +z */
 const steel=new THREE.MeshStandardMaterial({color:'#1a1f3d',roughness:.35,metalness:.6,emissive:'#0c1030'});
 const wedge=(pts,w,m,x,par)=>{const s=new THREE.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));const g=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:false});g.translate(0,0,-w/2);g.rotateY(-Math.PI/2);return add(g,m,x,0,0,par);};
 const flyer=(p,body,n1,n2,open)=>{const g1=basic(n1),g2=basic(n2);
  wedge([[-.6,.04],[.48,0],[.74,.08],[.68,.13],[-.62,.17]],.48,steel,0,p);wedge([[-.64,.16],[.7,.12],[.34,.21],[-.1,.25],[-.62,.27]],.52,body,0,p);
  if(open){wedge([[.4,.2],[.24,.37],[.2,.37],[.33,.2]],.4,glass,0,p);wedge([[-.2,.24],[-.25,.5],[-.33,.5],[-.36,.24]],.3,steel,0,p);tube(.3,.02,.02,n1,0,.5,-.29,p);}else{wedge([[.4,.18],[.02,.38],[-.32,.38],[-.6,.25]],.36,glass,0,p);wedge([[.04,.385],[-.34,.385],[-.64,.27],[-.6,.24],[-.32,.36],[.04,.36]],.12,body,0,p);}
  tube(.46,.028,.03,'#eaffff',0,.085,.715,p);tube(.5,.04,.03,RD,0,.19,-.635,p);tube(.32,.02,.95,n1,0,-.02,-.05,p);
  [-1,1].forEach(d=>{tube(.015,.022,1.15,n1,d*.264,.15,0,p);wedge([[-.78,.2],[-.28,.23],[-.66,.5],[-.82,.5]],.03,body,d*.25,p);tube(.036,.022,.17,n2,d*.25,.495,-.74,p);
   [.38,-.4].forEach(z=>{box(.12,.04,.1,steel,d*.3,.08,z,p);cy(.13,.1,.08,steel,d*.42,.09,z,p);const o=ring(.135,.018,g2,d*.42,.06,z,p);o.rotation.x=Math.PI/2;cy(.085,.085,.01,g1,d*.42,.045,z,p);});
   const j=cy(.06,.075,.16,steel,d*.13,.1,-.66,p);j.rotation.x=Math.PI/2;const f=add(new THREE.ConeGeometry(.05,.3,12),g2,d*.13,.1,-.87,p);f.rotation.x=-Math.PI/2;});};
  /* words on signs, drawn again when the lettering has loaded */
  const words=(w,h,f)=>basic('#ffffff',{map:tex(canvas(w,h,f)),fog:false,transparent:true}),say=(q,txt,x,y,size,c,wide)=>{q.font=`700 ${size}px "Chakra Petch",Arial,sans-serif`;q.textAlign='center';q.textBaseline='middle';q.fillStyle=c;q.fillText(txt,x,y,wide);};
  const later=(m,f)=>[1500,4000].forEach(ms=>setTimeout(()=>{const c=m.map.image,q=c.getContext('2d');q.clearRect(0,0,c.width,c.height);f(q,c.width,c.height);m.map.needsUpdate=true;},ms));
 /* the game center: two arcade machines under a neon sign, near the front corner */
 {const A=new THREE.Group();play.tw={arcade:A};A.position.set(8,0,-1);A.rotation.y=Q;scene.add(A);
  const shell=new THREE.MeshStandardMaterial({color:'#20264f',roughness:.4,metalness:.3,emissive:'#11163a'}),side=[[-.4,0],[.36,0],[.36,.74],[.5,.86],[.5,.93],[.22,1.03],[.1,1.52],[.32,1.62],[.32,1.95],[-.4,1.95]],inner=[[-.38,.02],[.33,.02],[.33,.76],[.46,.88],[.2,1],[.08,1.53],[.29,1.63],[.29,1.92],[-.38,1.92]];
  const shows=[
   /* a ball between two bats */
   (q,t)=>{const x=60+Math.abs((t*46)%184-92)-46,y=14+Math.abs((t*31)%104-52);q.fillStyle='#00e5ff';q.fillRect(8,Math.min(58,Math.max(6,y-10+Math.sin(t*2)*4)),4,20);q.fillStyle='#ff2a8a';q.fillRect(108,Math.min(58,Math.max(6,y-10+Math.cos(t*2)*4)),4,20);q.fillStyle='#26306b';for(let i=0;i<9;i++)q.fillRect(59,3+i*9,2,5);q.fillStyle='#fcee0a';q.fillRect(x|0,y|0,5,5);},
   /* a small ship flying through the stars */
   (q,t)=>{for(let i=0;i<22;i++){q.fillStyle=i%3?'#6f7fd0':'#ffffff';q.fillRect((i*37)%120,(i*23+t*(18+(i%3)*22))%88,2,2+(i%3));}const x=(56+Math.sin(t*1.3)*36)|0;q.fillStyle='#4dff9d';q.fillRect(x+3,58,3,4);q.fillRect(x,62,9,5);q.fillStyle='#ff8a3d';q.fillRect(x+3,67,3,2+(t*9|0)%4);q.fillStyle='#fcee0a';for(let k=0;k<3;k++)q.fillRect(x+4,(54-((t*50+k*20)%56))|0,1,5);}];
  [[-.53,CY,PK,'PLAY'],[.53,PK,YE,'ARCADE']].forEach(([x,n1,n2,name],i)=>{const g=grp(x,0,0,A);wedge(inner,.78,shell,0,g);
   [-1,1].forEach(d=>{wedge(side,.05,steel,d*.41,g);for(let k=1;k<side.length-1;k++){const [z0,y0]=side[k],[z1,y1]=side[k+1],o=add(new THREE.BoxGeometry(.056,.024,Math.hypot(z1-z0,y1-y0)+.02),basic(n1),d*.41,(y0+y1)/2,(z0+z1)/2,g);o.rotation.x=-Math.atan2(y1-y0,z1-z0);}});
   const c=canvas(120,90,q=>{q.fillStyle='#070a20';q.fillRect(0,0,120,90);}),m=tex(c,true),q=c.getContext('2d'),paint2=t=>{q.fillStyle='#070a20';q.fillRect(0,0,120,90);shows[i](q,t);if(t%1.2<.8)say(q,'PRESS E',60,78,13,'#ffffff');m.needsUpdate=true;};let last=-1;paint2(1.3);
   add(new THREE.PlaneGeometry(.68,.47),basic('#ffffff',{map:m}),0,1.27,.157,g).rotation.x=-.222;ticks.push(t=>{const k=t*12|0;if(!calm&&k!==last&&(inRoom()||k%4===0)){last=k;paint2(t);}});
   const top=(q,w,h)=>{q.fillStyle='#0b0d28';q.fillRect(0,0,w,h);say(q,name,w/2,h/2+4,78,n1,w-40);},mm=words(320,110,top);later(mm,top);add(new THREE.PlaneGeometry(.74,.255),mm,0,1.775,.295,g);
   {const p=grp(0,.945,.335,g);p.rotation.x=.44;cy(.018,.018,.13,steel,-.2,.065,0,p);sp(.045,basic(RD),-.2,.14,0,p);[[.06,YE],[.17,CY],[.28,PK]].forEach(([a,k],j)=>cy(.035,.04,.03,basic(k),a,.015,j%2?-.03:.03,p));}
   tube(.3,.3,.012,'#0a0d24',0,.22,.332,g);[-1,1].forEach(d=>tube(.03,.12,.02,n2,d*.07,.34,.336,g));tube(.78,.03,.02,n2,0,.04,.335,g);tube(.5,.03,.02,n2,0,.62,.335,g);});
  /* the sign on two posts */
  [-1,1].forEach(d=>box(.06,2.75,.06,steel,d*.99,0,-.3,A));box(2.3,.52,.1,steel,0,2.2,-.3,A);[2.19,2.7].forEach(y=>tube(2.34,.035,.12,PK,0,y,-.3,A));[-1,1].forEach(d=>tube(.035,.54,.12,PK,d*1.16,2.19,-.3,A));
  const title=(q,w,h)=>say(q,'GAME CENTER',w/2,h/2+5,92,YE,w-30),tm=words(700,150,title);later(tm,title);add(new THREE.PlaneGeometry(2.15,.46),tm,0,2.46,-.24,A);
  /* light on the floor in front, where the player stands */
  {const o=add(new THREE.PlaneGeometry(3.6,2.6),basic('#ffffff',{transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,map:tex(canvas(128,128,q=>{const g=q.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'rgba(190,40,255,.55)');g.addColorStop(.5,'rgba(60,60,255,.2)');g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(0,0,128,128);}))}),0,.05,.5,A);o.rotation.x=-Math.PI/2;}
  join(A);A.traverse(o=>{if(o.isMesh&&o.material===shell)o.castShadow=true;});
  const zone=add(new THREE.BoxGeometry(2.3,2.7,.9),new THREE.MeshBasicMaterial({visible:false}),0,1.35,0,A);zone.userData={live:true,run:openArcade,spot:arcadeAt,on:()=>inRoom()&&dark};room.picks.push(zone);
  room.OB.push([7.27,7.98,-.98,-.27],[8.02,8.73,-1.73,-1.02]);}
 /* a small framed sign */
 const label=(txt,w,h,c,x,y,z,par,ry)=>{const f=(q,a,b)=>{q.fillStyle='#080a1a';q.fillRect(0,0,a,b);q.strokeStyle=c;q.lineWidth=8;q.strokeRect(4,4,a-8,b-8);say(q,txt,a/2,b/2+4,b*.6,'#f2f6ff',a-44);},m=words(Math.round(w*220),Math.round(h*220),f);later(m,f);const o=add(new THREE.PlaneGeometry(w,h),m,x,y,z,par);o.rotation.y=ry||0;return o;};
 const clickZone=(w,h,d,x,y,z,par,run,spot)=>{const o=add(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({visible:false}),x,y,z,par);o.userData={live:true,run,spot,on:()=>inRoom()&&play.night()};room.picks.push(o);};
 const own3=g=>{join(g);g.traverse(o=>{o.userData.live=true;});return g;},flatRing=(r,w,c,x,y,z,par)=>{const o=ring(r,w,basic(c),x,y,z,par);o.rotation.x=Math.PI/2;return o;};
 /* the landing deck and the flying car, on the right edge */
 {const g=play.tw.deck=grp(0,0,0,scene);box(3.5,.16,3.2,steel,12.8,-.16,3.6,g);[2,5.2].forEach(z=>tube(3.5,.06,.06,YE,12.8,-.06,z,g));tube(.06,.06,3.2,YE,14.55,-.06,3.6,g);[2.4,4.8].forEach(z=>limb([[10.8,-2.4,z],[12.4,-1.5,z],[14,-.2,z]],.07,steel,g));
  flatRing(1.25,.035,CY,12.9,.03,3.6,g);flatRing(.9,.02,YE,12.9,.03,3.6,g);[[11.4,2.25],[14.3,2.25],[11.4,4.95],[14.3,4.95]].forEach(([x,z])=>{cy(.07,.09,.12,steel,x,.06,z,g);sp(.06,basic(RD),x,.15,z,g);});
  box(.06,1.15,.06,steel,10.7,0,1.75,g);label('FLYING CAR',1.55,.34,YE,10.7,1.3,1.75,g,Q);join(g);room.OB.push([10.55,10.85,1.6,1.9]);
  const c=play.car=grp(12.9,.35,3.6,scene),pink=new THREE.MeshStandardMaterial({color:'#ff3d8f',roughness:.3,emissive:'#c01460',emissiveIntensity:.55});c.scale.setScalar(1.9);c.rotation.order='YXZ';flyer(c,pink,CY,YE,true);own3(c);
  const f=play.boost=grp(0,0,0,c);[-1,1].forEach(d=>{const o=add(new THREE.ConeGeometry(.055,1,12,1,true),basic('#7fe9ff',{transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending}),d*.13,.1,-1.2,f);o.rotation.x=-Math.PI/2;o.userData.live=true;});f.visible=false;
  clickZone(3,1.8,2.8,12.6,.8,3.6,g,()=>rideCar(),carAt);}
 /* the DJ booth looks at the dance floor and at the visitor */
 {const g=play.tw.dj=grp(5.1,0,5.1,scene);g.rotation.y=Q;const top=new THREE.MeshStandardMaterial({color:'#2a315f',roughness:.35,metalness:.3,emissive:'#141a40'});
  box(2.6,.95,.7,steel,0,0,0,g);box(2.76,.07,.86,top,0,.95,0,g);tube(2.8,.03,.03,PK,0,.95,.44,g);tube(2.6,.03,.03,CY,0,.03,.37,g);
  play.disc=[-1,1].map(d=>{cy(.3,.3,.03,steel,d*.78,1.035,0,g);const r=grp(d*.78,1.06,0,g);cy(.27,.27,.025,new THREE.MeshStandardMaterial({color:'#0b0d1c',roughness:.25}),0,0,0,r);cy(.1,.1,.03,basic(d<0?CY:PK),0,.004,0,r);tube(.16,.006,.02,'#ffffff',.17,.012,0,r);own3(r);return r;});
  [CY,PK,YE,GR].forEach((c,i)=>[-1,1].forEach(z=>tube(.09,.03,.09,c,-.2+i*.133,1.02,z*.1,g)));
  const c=canvas(104,34,()=>{}),m=tex(c,true),q=c.getContext('2d');play.bars={q,m};add(new THREE.PlaneGeometry(2.36,.72),basic('#ffffff',{map:m}),0,.5,.356,g);
  play.cone=[];[-1,1].forEach(d=>{const s=grp(d*1.85,0,-.05,g);box(.72,1.75,.62,steel,0,0,0,s);tube(.76,.03,.03,d<0?CY:PK,0,1.74,.31,s);tube(.76,.03,.03,d<0?CY:PK,0,0,.31,s);[[.52,.27],[1.2,.2]].forEach(([y,r])=>{const o=grp(0,y,.32,s);const a=cy(r,r*.6,.07,new THREE.MeshStandardMaterial({color:'#0d1024',roughness:.4}),0,0,0,o);a.rotation.x=Math.PI/2;ring(r,.022,basic(d<0?CY:PK),0,0,.03,o);sp(r*.32,top,0,0,.03,o,1,1,.5);own3(o);play.cone.push(o);});});
  label('DJ',.62,.34,PK,0,1.24,.3,g);join(g);[-1.85,-1.05,-.35,.35,1.05,1.85].forEach(x=>room.OB.push([5.1+x*SQ-.27,5.1+x*SQ+.27,5.1-x*SQ-.27,5.1-x*SQ+.27]));clickZone(4.6,1.9,.9,0,.95,0,g,()=>startDj(),djAt);}
 /* the dance floor, 36 tiles that follow the beat */
 {const n=6,o=new THREE.InstancedMesh(new THREE.BoxGeometry(.6,.05,.6),basic('#ffffff'),n*n),k=new THREE.Matrix4();for(let i=0;i<n*n;i++){o.setMatrixAt(i,k.makeTranslation((i%n-2.5)*.64,.03,((i/n|0)-2.5)*.64));o.setColorAt(i,new THREE.Color('#1a2050'));}o.frustumCulled=false;play.tiles=o;const g=play.tw.dance=grp(8,0,8,scene);[-1,1].forEach(d=>{tube(4,.07,.05,CY,0,0,d*1.98,g);tube(.05,.07,4,PK,d*1.98,0,0,g);});join(g);g.add(o);}
 /* the hoverboard on its stand, on the left edge */
 {const g=play.tw.stand=grp(3.6,0,10,scene);cy(.78,.86,.08,steel,0,.04,0,g);flatRing(.72,.025,CY,0,.09,0,g);flatRing(.4,.018,PK,0,.09,0,g);box(.06,1.1,.06,steel,-1.05,0,.3,g);label('HOVERBOARD',1.5,.33,CY,-1.05,1.25,.3,g,Q);join(g);room.OB.push([3.2,4,9.75,10.4],[2.4,2.7,10.15,10.45]);
  const b=play.board=grp(3.6,.45,10,scene),o=soft(.4,1.25,.07,.19,new THREE.MeshStandardMaterial({color:'#2b3270',roughness:.3,emissive:'#161c4c'}),0,0,0,b);o.rotation.x=Math.PI/2;const e=soft(.45,1.3,.03,.21,basic(CY),0,-.025,0,b);e.rotation.x=Math.PI/2;tube(.05,.012,.8,PK,0,.036,0,b);[-.4,.4].forEach(z=>{cy(.13,.1,.06,steel,0,-.07,z,b);flatRing(.12,.022,PK,0,-.1,z,b);});own3(b);
  clickZone(1.6,1.5,1.4,0,.7,0,g,()=>takeBoard(),boardAt);
  /* the light it leaves behind */
  const N=46,t=new THREE.BufferGeometry(),pos=new Float32Array(N*6),col=new Float32Array(N*6),idx=[],a=new THREE.Color(CY),z=new THREE.Color(PK),c=new THREE.Color();for(let i=0;i<N;i++){c.copy(a).lerp(z,i/N).multiplyScalar((1-i/N)**1.4);for(let k=0;k<2;k++)c.toArray(col,(i*2+k)*3);if(i<N-1)idx.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);}t.setAttribute('position',new THREE.BufferAttribute(pos,3));t.setAttribute('color',new THREE.BufferAttribute(col,3));t.setIndex(idx);t.setDrawRange(0,0);
  const w=new THREE.Mesh(t,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false}));w.frustumCulled=false;w.userData.live=true;scene.add(w);play.tail={N,t,pos,pts:[]};}
 /* where the robots charge, on the left wall */
 {const g=play.tw.charge=grp(-6.5,0,8.5,scene);g.rotation.y=Math.PI/2;box(3.7,1.55,.14,steel,0,0,-.38,g);tube(3.7,.04,.04,GR,0,1.55,-.3,g);label('ROBOT CHARGER',2.5,.42,GR,0,2.35,-.42,g);
  play.level=[1.1,0,-1.1].map(x=>{cy(.42,.47,.07,steel,x,.035,.8,g);flatRing(.4,.022,GR,x,.075,.8,g);box(.5,1.1,.1,steel,x,.2,-.28,g);tube(.34,.84,.02,'#0a1a18',x,.33,-.225,g);limb([[x+.2,.3,-.2],[x+.28,.1,.1],[x+.1,.05,.42]],.025,steel,g);const o=grp(x,.36,-.205,g);tube(.28,.78,.02,GR,0,0,0,o).userData.live=true;return o;});
  box(.62,.36,.42,steel,-1.95,0,.25,g);tube(.64,.03,.44,YE,-1.95,.34,.25,g);[-.17,0,.17].forEach((x,i)=>{cy(.065,.065,.22,basic([GR,CY,GR][i]),-1.95+x,.45,.25,g);cy(.03,.03,.05,steel,-1.95+x,.58,.25,g);});join(g);room.OB.push([-7,-6.2,6.7,10.7]);
  play.cells=[0,1,2].map(()=>{const o=grp(0,0,0,scene);cy(.09,.09,.26,basic(GR),0,0,0,o);cy(.095,.095,.06,basic('#ffffff'),0,.05,0,o);cy(.04,.04,.06,steel,0,.16,0,o);own3(o);o.scale.setScalar(.001);return {o,t:9};});clickZone(3.9,2.4,1.7,0,1.1,.4,g,()=>feedBots(),chargeAt);}
 /* the switch for the city, on the right wall */
 {const g=play.tw.city=grp(8.7,0,-6.35,scene),V='#a77bff';box(2.1,.85,.7,steel,0,0,0,g);tube(2.14,.03,.03,V,0,.84,.36,g);tube(2.14,.03,.03,V,0,.03,.36,g);const d=grp(0,.98,.05,g);d.rotation.x=.42;box(2,.06,.62,new THREE.MeshStandardMaterial({color:'#2a315f',roughness:.35,emissive:'#141a40'}),0,-.03,0,d);
  play.keys=MOODS.map((k,i)=>{const o=cy(.12,.13,.07,basic(k.c),-.72+i*.36,.06,.04,d);o.userData.live=true;return o;});
  const view=canvas(256,140,(q,w,h)=>{q.fillStyle='#0b0d24';q.fillRect(0,0,w,h);for(let i=0;i<17;i++){const b=30+(i*53%79);q.fillStyle='#2a2f58';q.fillRect(i*15,h-b,13,b);q.fillStyle='#ffffff';for(let k=0;k<b/9-1;k++)if((i*7+k*5)%3)q.fillRect(i*15+3+(k%2)*5,h-b+4+k*9,3,4);}});play.view=basic('#ffffff',{map:tex(view)});box(2.16,1.22,.06,steel,0,1.62,-.52,g);add(new THREE.PlaneGeometry(2.04,1.1),play.view,0,2.23,-.48,g);label('CITY LIGHTS',2.1,.42,V,0,3.3,-.5,g);join(g);room.OB.push([7.6,9.8,-7,-5.95]);clickZone(2.3,3.2,1,0,1.6,0,g,()=>nextMood(),cityAt);}
 /* two helicopters: one circles the house, the other sometimes flies across */
 play.heli=[[ '#ff8a3d',PK],['#5a7bff',CY]].map(([c1,n])=>{const g=grp(0,0,0,outside),b=new THREE.MeshStandardMaterial({color:c1,roughness:.35,emissive:c1,emissiveIntensity:.35});sp(.5,b,0,0,0,g,.85,.86,1.3);sp(.42,glass,0,.06,.36,g,.86,.8,.9);limb([[0,.12,-.5],[0,.16,-1.2],[0,.22,-1.9]],.1,b,g);wedge([[-1.75,.15],[-2.1,.15],[-2.25,.75],[-2,.75]],.05,b,0,g);tube(.5,.03,.16,n,0,.2,-1.8,g);
  [-1,1].forEach(d=>{limb([[d*.38,-.58,.7],[d*.38,-.62,.5],[d*.38,-.62,-.6]],.035,steel,g);limb([[d*.2,-.3,.2],[d*.38,-.62,.25]],.028,steel,g);limb([[d*.2,-.3,-.2],[d*.38,-.62,-.25]],.028,steel,g);tube(.02,.05,.9,n,d*.43,-.05,-.05,g);});cy(.05,.05,.24,steel,0,.52,0,g);sp(.07,basic(RD),0,-.45,0,g);own3(g);
  const r=grp(0,.66,0,g),k=grp(.1,.55,-2.08,g);box(3.4,.02,.13,steel,0,0,0,r);box(.13,.02,3.4,steel,0,0,0,r);[[1.6,0],[-1.6,0],[0,1.6],[0,-1.6]].forEach(([x,z])=>tube(.18,.025,.18,n,x,0,z,r));own3(r);box(.02,.7,.06,steel,0,-.35,0,k);box(.02,.06,.7,steel,0,-.03,0,k);own3(k);
  const l=add(new THREE.ConeGeometry(1.3,6,28,1,true),basic('#cfe8ff',{transparent:true,opacity:.05,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false}),0,-3.3,.9,g);l.rotation.x=.28;l.userData.live=true;g.scale.setScalar(1.35);return {g,r,k,l};});
 /* fireworks wait in the dark until somebody asks for them */
 play.fire=[0,1,2,3,4,5].map(i=>{const n=90,g=new THREE.BufferGeometry(),p=new Float32Array(n*3),d=[];for(let j=0;j<n;j++){const y=1-2*(j+.5)/n,r=Math.sqrt(1-y*y),a=j*2.399;d.push([Math.cos(a)*r,y,Math.sin(a)*r,.8+(j*37%20)/60]);}g.setAttribute('position',new THREE.BufferAttribute(p,3));const o=new THREE.Points(g,new THREE.PointsMaterial({color:CY,size:.26,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));o.frustumCulled=false;outside.add(o);return {o,p,d,t:9,at:[0,0,0]};});play.nextFire=0;
 play.side=side;play.bg=scene.background;play.night=()=>window.room3D.isNight();
 const cars=[];for(let i=0;i<12;i++){const p=new THREE.Group(),along=i%2,lane=pick([12.4,-9,16.1,-13.6,20.7])*(1),dir=i%4<2?1:-1;outside.add(p);const nc=pick([CY,PK]),c1=paint[i%7];flyer(p,c1,nc,nc===CY?PK:CY);join(p);p.traverse(o=>{o.userData.live=true;});cars.push({p,along,lane,dir,o:rnd()*60,v:4+rnd()*4,y:-3-rnd()*3.5});}
 const carsAt=t=>cars.forEach(c=>{const s=((c.o+t*c.v)%64-32)*c.dir;c.p.position.set(c.along?s:c.lane,c.y,c.along?c.lane:s);c.p.rotation.y=(c.along?Math.PI/2:0)+(c.dir<0?Math.PI:0);});carsAt(0);parts.fly=cars;
 if(!calm){ticks.push(carsAt);
  const N=420,v=new Float32Array(N*6),dr=[];for(let i=0;i<N;i++){let x,z;do{x=-22+rnd()*44;z=-22+rnd()*44;}while(x>-7.6&&x<11.4&&z>-7.6&&z<11.4);dr.push([x,rnd()*24-10,z,14+rnd()*8]);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(v,3));const rain=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#8fb4ff',transparent:true,opacity:.28}));rain.frustumCulled=false;outside.add(rain);parts.rain=rain;
  ticks.push((t,dt)=>{dr.forEach((d,i)=>{d[1]-=d[3]*dt*(play.mood===3?1.8:1);if(d[1]<-10)d[1]+=22;v.set([d[0],d[1],d[2],d[0],d[1]+.5,d[2]],i*6);});g.attributes.position.needsUpdate=true;});}


 /* glow around everything bright */
 let main,a,b,W=0,H=0;const RT=(w,h)=>new THREE.WebGLRenderTarget(w,h,{depthBuffer:false});
 const ub={c:{value:null}},uh={c:{value:null},d:{value:new THREE.Vector2()}},uc={c:{value:null},b:{value:null},k:{value:1}};parts.mix=uc.k;
 const bright=pass(ub,'uniform sampler2D c;void main(){vec3 a=texture2D(c,u).rgb;float m=max(a.r,max(a.g,a.b)),l=min(a.r,min(a.g,a.b));gl_FragColor=vec4(a*smoothstep(.62,1.,m)*(.35+.65*(m-l)/max(m,.01)),1.);}');
 const blur=pass(uh,'uniform sampler2D c;uniform vec2 d;void main(){vec3 a=texture2D(c,u).rgb*.2;for(int i=1;i<6;i++){float f=float(i),w=.16*exp(-f*f*.075);a+=(texture2D(c,u+d*f).rgb+texture2D(c,u-d*f).rgb)*w;}gl_FragColor=vec4(a,1.);}');
 const mixed=pass(uc,'uniform sampler2D c,b;uniform float k;void main(){vec3 a=texture2D(c,u).rgb+texture2D(b,u).rgb*.85*k;vec2 q=u-.5;a*=1.-dot(q,q)*.55*k;gl_FragColor=vec4(a,1.);}');
 return ()=>{const s=R.getDrawingBufferSize(new THREE.Vector2());if(s.x!==W||s.y!==H){W=s.x;H=s.y;[main,a,b].forEach(r=>r&&r.dispose());main=R.capabilities.isWebGL2?new THREE.WebGLMultisampleRenderTarget(W,H):new THREE.WebGLRenderTarget(W,H);a=RT(Math.ceil(W/4),Math.ceil(H/4));b=RT(Math.ceil(W/4),Math.ceil(H/4));}
  R.setRenderTarget(main);R.render(scene,cam);ub.c.value=main.texture;blit(bright,a);
  [1,2.4].forEach(k=>{uh.c.value=a.texture;uh.d.value.set(k*4/W,0);blit(blur,b);uh.c.value=b.texture;uh.d.value.set(0,k*4/H);blit(blur,a);});
  uc.c.value=main.texture;uc.b.value=a.texture;blit(mixed,null);};
};

/* pieces that never move are joined by colour, so slower laptops have far less to draw */
const join=root=>{root.updateWorldMatrix(true,true);const back=root.matrixWorld.clone().invert();const by=new Map();root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.userData.live&&!Array.isArray(o.material)){const k=(o.material.type+o.material.color.getHex()+'/'+o.material.side+o.castShadow+o.receiveShadow+(o.material.map?o.id:''));(by.get(k)||by.set(k,[]).get(k)).push(o);}});
 by.forEach(list=>{if(list.length<2)return;const P=[],N=[];list.forEach(o=>{const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld).applyMatrix4(back);P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);o.parent.remove(o);});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));const m=new THREE.Mesh(g,list[0].material);m.castShadow=list[0].castShadow;m.receiveShadow=list[0].receiveShadow;root.add(m);});};
/* the bright room stands on a small island by the sea in Penang, with the bridge behind it. The island uses the smooth shapes and the colours of the room: its wood, cream, red, teal and wall blue */
const seaside=new THREE.Group(),cosy=new THREE.Group(),mini=new THREE.Group(),dayTicks=[],lawnTicks=[];scene.add(seaside,cosy);cosy.add(mini);
/* by day there is no room: every section is a small open hut on the island. For each: its middle in the room, its place on the half circle in degrees, where 0 is the top, and if it came from the left wall */
const Q=Math.PI/4,isle={about:[-6.7,4.1,-73,1],awards:[-6.65,-1.8,-37,1],experience:[-3.6,-6.4,0,0],music:[1,-6.2,37,0],contact:[5.2,-6.7,73,0]};
/* they stand in a half circle around the table and all face it */
Object.values(isle).forEach(a=>{const [cx,cz,deg,left]=a,k=deg*Math.PI/180,R=10.5+Math.abs(deg)*.011;a.splice(0,4,cx,cz,Math.sin(k)*R,.42-Math.cos(k)*R,-k,left);});
const extra={},homes=room.S.map(s=>[...s.spot]);Object.keys(isle).forEach(id=>{extra[id]=new THREE.Group();spots[id].add(extra[id]);});
const toIsle=(id,x,z)=>{const [cx,cz,wx,wz,f,left]=isle[id],r=(left?-Q:Q)+f,a=x-cx,b=z-cz;return [(wx+wz)*Math.SQRT1_2+a*Math.cos(r)+b*Math.sin(r),(wz-wx)*Math.SQRT1_2-a*Math.sin(r)+b*Math.cos(r)];};
const fromIsle=(id,x,z)=>{const [cx,cz,wx,wz,f,left]=isle[id],r=(left?-Q:Q)+f,a=x-(wx+wz)*Math.SQRT1_2,b=z-(wz-wx)*Math.SQRT1_2;return [cx+a*Math.cos(r)-b*Math.sin(r),cz+a*Math.sin(r)+b*Math.cos(r)];};
const blocks=[['about',0],['awards',1],['experience',2],['music',3],['music',4]].map(([id,i])=>[id,room.OB[i]]).concat([['contact',[4.1,6.3,-9,-6.5]]]);
const beds=[[2.6,10.9,.8],[3.6,10,1.05],[8.4,8.1,1],[9.4,7.2,.75],[12.2,5.9,.95],[13,5.2,.7]],shrubs=beds.flatMap(([x,z,k],i)=>[[-x-.1,z+.1,k*.6+.2]].concat(i===2||i===3?[]:[[x+.35,z-.05,k*.57+.2]]));
const onIsle=(x,z)=>{const u=(x-z)*Math.SQRT1_2,v=(x+z)*Math.SQRT1_2;if((Math.abs(u)<.6&&v>10&&v<17.35)||(u>-2.5&&u<.6&&v>16.25&&v<17.4))return true;if((v>0?Math.hypot(u/13.4,(v-.3)/10.7):Math.hypot(u/12.6,(v-.3)/9.8))>1||shrubs.some(([a,b,r])=>Math.hypot(u-a,v-b)<r)||room.atTable(x,z)||(x>4.25&&x<6.35&&z>-.85&&z<1.25))return false;if(Math.hypot((u+4.4)/2.8,(v-6.2)/1.65)<1||Math.hypot(u+10.9,v-3.1)<1.4||Math.hypot(u-12,v-1.1)<.85||Math.hypot(u-3.7,v-7.7)<1.6||(Math.abs(u+7.5)<1.4&&v>1.2&&v<3.05)||(Math.abs(u-8.1)<2.25&&Math.abs(v-9.1)<1.05))return false;if(Math.abs(u-7.9)<2.6&&v>2&&v<5.4)return false;
 return !blocks.some(([id,o])=>{const [a,b]=fromIsle(id,x,z);return a>o[0]-.35&&a<o[1]+.35&&b>o[2]-.35&&b<o[3]+.35;});};
const settle=day=>{Object.keys(isle).forEach(id=>{const g=spots[id];extra[id].visible=day;if(day){const [x,z]=toIsle(id,0,0);g.position.set(x,0,z);g.rotation.y=(isle[id][5]?-Q:Q)+isle[id][4];}else{g.position.set(0,0,0);g.rotation.y=0;}});
 const call=room.S.find(s=>s.id==='contact');call.html=day?call.html.replace('Door, contact','Telephone, contact').replace('Knock knock','Ring ring'):call.html.replace('Telephone, contact','Door, contact').replace('Ring ring','Knock knock');
 room.S.forEach((s,i)=>{const h=day&&isle[s.id]?toIsle(s.id,...homes[i]):homes[i];s.spot[0]=h[0];s.spot[1]=h[1];rings[i].position.x=h[0];rings[i].position.z=h[1];});
 room.home=day?null:new THREE.Vector3(2,0,2);room.near=day?new THREE.Vector3(.9,0,.9):null;room.walkOn(day?onIsle:null,day?13:10.5,day?2.4:2.3);room.wide=day?29:25.5;room.setZoom(day?(innerWidth<innerHeight*.8?3.15:1.85):1.7);};
/* round shapes for the people, the animals and the small owner */
const grp=(x,y,z,par)=>{const g=new THREE.Group();g.position.set(x,y,z);par.add(g);return g;};
const sp=(r,m,x,y,z,par,a,b,c)=>{const o=add(new THREE.SphereGeometry(r,24,16),m,x,y,z,par);o.scale.set(a||1,b||1,c||1);return o;};
const cy=(a,b,h,m,x,y,z,par)=>add(new THREE.CylinderGeometry(a,b,h,22),m,x,y,z,par);
const ring=(r,w,m,x,y,z,par,arc)=>add(new THREE.TorusGeometry(r,w,8,28,arc||Math.PI*2),m,x,y,z,par);
/* a box with soft edges, placed by its middle */
const soft=(w,h,d,r,m,x,y,z,par)=>{const f=new THREE.Shape(),a=w/2-r,b=h/2-r,e=Math.min(r,d/2)*.6,q=r-e;f.moveTo(-a-q,-b);f.lineTo(-a-q,b);f.absarc(-a,b,q,Math.PI,Math.PI/2,true);f.lineTo(a,b+q);f.absarc(a,b,q,Math.PI/2,0,true);f.lineTo(a+q,-b);f.absarc(a,-b,q,0,-Math.PI/2,true);f.lineTo(-a,-b-q);f.absarc(-a,-b,q,-Math.PI/2,-Math.PI,true);
 const g=new THREE.ExtrudeGeometry(f,{depth:d-e*2,bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelSegments:4,curveSegments:6});g.translate(0,0,-(d/2-e));return add(g,m,x,y,z,par);};
const turned=(pts,m,x,y,z,par)=>{const o=add(new THREE.LatheGeometry(pts.map(([r,h])=>new THREE.Vector2(r,h)),32),m,x,y,z,par);o.rotation.y=Math.PI;return o;};
const limb=(pts,r,m,par)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v=>v.isVector3?v:new THREE.Vector3(...v))),16,r,14),m,0,0,0,par);
const guest={on:false,t:9,e:0,k:0,food:[]};
/* the wave that turns the island into the city: a material that melts can be cut off by the distance to the lake (M.x) or by the height (M.y), in little cubes with a neon edge */
const wave={value:new THREE.Vector2()},tide=()=>({M:{value:new THREE.Vector3(0,0,1e3)},L:{value:0}}),front2={sea:tide(),town:tide(),floor:tide()};
const edgeA={value:new THREE.Color('#00e5ff')},edgeB={value:new THREE.Color('#ff2b99')};
const melt=(m,u)=>{m.userData.melt=u;m.onBeforeCompile=s=>{s.uniforms.wC=wave;s.uniforms.wF=edgeA;s.uniforms.wG=edgeB;s.uniforms.wM=m.userData.melt.M;s.uniforms.wL=m.userData.melt.L;
  s.vertexShader='varying vec3 wP;uniform vec3 wM;uniform vec2 wC;uniform float wL;\n'+s.vertexShader.replace('#include <project_vertex>','vec4 wQ=modelMatrix*vec4(transformed,1.);float wV=wM.x*distance(wQ.xz,wC)+wM.y*wQ.y+wM.z;if(wQ.y>.06||wQ.y<-1.5)wQ.y+=wL*exp(-wV*wV*.35);wP=wQ.xyz;vec4 mvPosition=viewMatrix*wQ;gl_Position=projectionMatrix*mvPosition;');
  s.fragmentShader='varying vec3 wP;uniform vec3 wM,wF,wG;uniform vec2 wC;\n'+s.fragmentShader.replace('void main() {','void main() {float wD=distance(wP.xz,wC);vec3 wB=floor(wP*(wD<19.?2.7:.9)+.01);float wN=fract(sin(dot(wB,vec3(12.99,78.23,37.72)))*43758.5),wE=wM.x*wD+wM.y*wP.y+wM.z+(wN-.5)*(wM.x==0.?.7:wM.x*2.2);if(wE<0.)discard;').replace('#include <premultiplied_alpha_fragment>','#include <premultiplied_alpha_fragment>\nif(wE<1.3)gl_FragColor=vec4(mix(gl_FragColor.rgb,wN<.5?wF:wG,smoothstep(1.3,.1,wE)),max(gl_FragColor.a,smoothstep(1.3,.1,wE)*step(.3,gl_FragColor.a)));');};return m;};
/* a big red question mark, for the things that change the world */
const question=par=>{const q=grp(0,0,0,par),V=new THREE.MeshStandardMaterial({color:'#ef3328',roughness:.35,emissive:'#a3140c',emissiveIntensity:.55}),edge=new THREE.MeshBasicMaterial({color:'#fffaf0',side:THREE.BackSide}),pts=[[-.52,1.42],[-.46,1.78],[-.2,2.04],[.14,2.06],[.44,1.86],[.52,1.52],[.38,1.22],[.12,.98],[.02,.72],[.02,.52]].map(([x,y])=>new THREE.Vector3(x,y,0));
 [[.185,V],[.25,edge]].forEach(([r,m])=>{add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),48,r,16),m,0,0,0,q);[pts[0],pts[9]].forEach(p=>sp(r,m,p.x,p.y,p.z,q));sp(r*1.16,m,.02,.06,0,q);});q.traverse(o=>{if(o.isMesh&&o.material===V)o.castShadow=true;});return q;};
/* in the dark city a small sun sleeps in a glass tube. Whoever wakes it brings the day back */
const pod={g:new THREE.Group()},podAt=[-1,8],brolly=new THREE.Group();scene.add(pod.g);room.OB.push([-1.55,-.45,7.45,8.55]);bod.parent.add(brolly);brolly.visible=false;
const makePod=()=>{if(pod.sun)return;const std=(c,e,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.4,metalness:.3,emissive:e||'#000000'},o||{})),base=pod.base=grp(podAt[0],0,podAt[1],pod.g),K=std('#1b2047','#0b0e26'),L=std('#39417e','#171b40'),Y=basic('#ffc93a'),w=basic('#ffffff');base.rotation.y=Q;
 cy(.72,.82,.16,K,0,.08,0,base);cy(.6,.68,.34,L,0,.32,0,base);cy(.62,.62,.05,K,0,.51,0,base);[[.73,.17],[.62,.535]].forEach(([r,y])=>{const o=ring(r,.022,Y,0,y,0,base);o.rotation.x=Math.PI/2;});
 {const o=add(new THREE.CylinderGeometry(.655,.69,.24,40,1,true,-.72,1.44),basic('#ffffff',{map:tex(canvas(512,96,q=>{q.fillStyle='#ffc93a';q.fillRect(0,0,512,96);q.fillStyle='#14172f';for(let i=-1;i<22;i++)[0,84].forEach(y=>{q.beginPath();q.moveTo(i*26,y);q.lineTo(i*26+13,y);q.lineTo(i*26+22,y+12);q.lineTo(i*26+9,y+12);q.fill();});q.font='700 52px "Chakra Petch",Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('DO NOT WAKE',256,50,440);}))}),0,.32,0,base);o.userData.live=true;}
 [-1,1].forEach(d=>{limb([[d*.6,.3,-.25],[d*.95,.22,-.3],[d*1.02,.04,-.1],[d*.8,.035,.35]],.035,K,base);sp(.055,basic(d<0?CY:PK),d*.8,.05,.36,base);});join(base);
 const glassy=(o,k)=>new THREE.MeshBasicMaterial(Object.assign({color:'#ffe9b8',transparent:true,opacity:k,depthWrite:false,blending:THREE.AdditiveBlending},o));pod.glass=grp(podAt[0],0,podAt[1],pod.g);pod.glass.rotation.y=Q;add(new THREE.CylinderGeometry(.54,.54,1.24,40,1,true),glassy({side:THREE.DoubleSide},.1),0,1.16,0,pod.glass);[-.4,-.33].forEach((x,i)=>{const o=add(new THREE.PlaneGeometry(i?.02:.05,.9),glassy({color:'#ffffff'},.55),x,1.2,.36,pod.glass);});
 pod.lidY=1.8;pod.lid=grp(podAt[0],pod.lidY,podAt[1],pod.g);cy(.6,.6,.09,K,0,0,0,pod.lid);cy(.34,.52,.16,L,0,.12,0,pod.lid);{const o=ring(.6,.022,Y,0,0,0,pod.lid);o.rotation.x=Math.PI/2;}join(pod.lid);
 /* the sun: short rays, a sleeping face and a face that is awake */
 const S=pod.sun=grp(podAt[0],1.12,podAt[1],pod.g);S.rotation.y=Q;pod.rays=grp(0,0,-.02,S);sp(.25,basic('#ffbf2e'),0,0,0,S);for(let i=0;i<10;i++){const a=i/10*Math.PI*2,o=add(new THREE.ConeGeometry(.055,.13,4),basic(i%2?'#ff9a2a':'#ffd34d'),Math.cos(a)*.345,Math.sin(a)*.345,0,pod.rays);o.rotation.z=a-Math.PI/2;}join(pod.rays);
 const ink=basic('#6a2c05'),shut=grp(0,0,0,S),awake=grp(0,0,0,S);[-1,1].forEach(d=>{const m=ring(.04,.011,ink,d*.095,.03,.235,shut,Math.PI);m.rotation.z=Math.PI;sp(.034,ink,d*.095,.035,.228,awake,1,1.3,.5);sp(.011,w,d*.095+.012,.055,.246,awake);sp(.034,basic('#ff7d5c'),d*.158,-.035,.19,S,1,.65,.5);});sp(.016,ink,0,-.05,.248,shut);{const m=ring(.05,.013,ink,0,-.035,.24,awake,Math.PI);m.rotation.z=Math.PI;}
 pod.wake=on=>{shut.visible=!on;awake.visible=on;};pod.wake(false);
 const soft2=tex(canvas(128,128,q=>{const g=q.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,205,90,1)');g.addColorStop(.35,'rgba(255,160,50,.4)');g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(0,0,128,128);}));pod.halo=new THREE.Sprite(new THREE.SpriteMaterial({map:soft2,transparent:true,opacity:.35,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));pod.halo.scale.setScalar(1.7);S.add(pod.halo);
 pod.pool=add(new THREE.PlaneGeometry(4.6,4.6),basic('#ffffff',{map:soft2,transparent:true,opacity:.9,depthWrite:false,blending:THREE.AdditiveBlending}),podAt[0],.045,podAt[1],pod.g);pod.pool.rotation.x=-Math.PI/2;
 const z=tex(canvas(64,64,q=>{q.fillStyle='#ffe9a8';q.font='700 56px "Chakra Petch",Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('z',32,30);}));pod.zz=[0,1,2].map(()=>{const o=new THREE.Sprite(new THREE.SpriteMaterial({map:z,transparent:true,depthWrite:false,fog:false}));pod.g.add(o);return o;});
 pod.mark=question(pod.g);pod.mark.position.set(podAt[0],2.15,podAt[1]);
 const zone=add(new THREE.CylinderGeometry(.85,.85,3.6,14),new THREE.MeshBasicMaterial({visible:false}),podAt[0],1.8,podAt[1],pod.g);zone.userData={live:true,run:()=>{},spot:[.15,8.45],on:()=>inRoom()&&dark};room.picks.push(zone);
 /* the umbrella for the way down */
 const cloth=['#fffdf7','#e4572e'].map(c=>new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide,emissive:c,emissiveIntensity:.25}));cy(.022,.022,1.25,new THREE.MeshLambertMaterial({color:'#fffaf0'}),0,.62,0,brolly);for(let i=0;i<10;i++){const o=add(new THREE.ConeGeometry(.92,.42,2,1,true,i*Math.PI/5,Math.PI/5),cloth[i%2],0,1.2,0,brolly);o.userData.cloth=true;}sp(.045,cloth[1],0,1.43,0,brolly);podPose(0);};
const podPose=t=>{const b=Math.sin(t*1.5);pod.wake(false);pod.sun.position.set(podAt[0],1.12+b*.05,podAt[1]);pod.sun.scale.set(1+b*.03,1-b*.03,1+b*.03);pod.sun.rotation.set(.1,Q,Math.sin(t*.8)*.12);pod.rays.rotation.z=t*.15;pod.halo.material.opacity=.34+b*.08;pod.pool.material.opacity=.8+b*.12;pod.glass.visible=pod.lid.visible=pod.base.visible=true;pod.base.scale.y=1;pod.lid.position.y=pod.lidY;pod.lid.rotation.x=0;pod.mark.position.y=2.15+Math.sin(t*2)*.08;pod.mark.rotation.y=Q+Math.sin(t*1.1)*.42;pod.mark.scale.setScalar(.58*(1+Math.sin(t*4)*.02));
 pod.zz.forEach((o,i)=>{const s=(t*.28+i/3)%1;o.visible=true;o.position.set(podAt[0]+.35+s*.5+Math.sin(s*7+i)*.08,1.5+s*1.1,podAt[1]-.35-s*.3);o.scale.setScalar(.14+s*.2);o.material.opacity=Math.sin(s*Math.PI);});};
/* three small robots live in the night: two cats and a puppy that float around */
const crew=new THREE.Group(),fx=new THREE.Group(),bots=[],botHome=[[-1.5,4.6],[3.4,-2.6],[-3.2,-2.7]];scene.add(crew,fx);fx.visible=false;
const beat=[];let nextBeat=0;
const makeBots=()=>{if(bots.length)return;const K=new THREE.MeshStandardMaterial({color:'#0e1026',roughness:.2,emissive:'#070919'}),C=basic(CY),Pk=basic(PK),w=basic('#ffffff');
 const pad=tex(canvas(128,128,x=>{const g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'rgba(255,60,160,.75)');g.addColorStop(.45,'rgba(0,229,255,.25)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);}));
 [['robot kitten','#ff9d3c','#8a3a06','#ffe3bd',0],['robot puppy','#cfe4ff','#3d5688','#ffffff',1],['robot kitten','#7a63e6','#33247c','#c9bfff',0]].forEach(([name,c1,e1,c2,dog],k)=>{
  const M=(c,e)=>new THREE.MeshStandardMaterial({color:c,roughness:.32,metalness:.1,emissive:e,emissiveIntensity:.75}),W=M(c1,e1),L=M(c2,dog?'#5a6f9c':e1),D=dog?M('#5b8be0','#1e3a78'):W,g=grp(0,0,0,crew),b=grp(0,0,0,g),q=grp(0,.33,0,b),E=grp(0,0,0,q),H=grp(0,0,0,q),ears=[];g.scale.setScalar(.92);
  /* a tiny round body with paws, and a big head with a bright face */
  sp(.17,W,0,.19,0,b,1,1.02,.95);sp(.13,L,0,.18,.06,b,.95,1.05,.95);[-1,1].forEach(d=>{sp(.055,L,d*.085,.045,.07,b,1,.75,1.35);sp(.05,W,d*.165,.2,.06,b,.8,1.25,.9);});{const o=ring(.135,.02,K,0,.325,0,b);o.rotation.x=Math.PI/2;}sp(.036,basic(YE),0,.29,.15,b);
  soft(.64,.48,.5,.22,W,0,.21,0,q);soft(.52,.31,.1,.13,K,0,.19,.215,q);
  [-1,1].forEach(d=>{sp(.05,C,d*.118,.2,.27,E,.82,1.3,.25);sp(.016,w,d*.118+.015,.228,.283,E,1,1,.4);ring(.045,.013,C,d*.118,.185,.272,H,Math.PI);sp(.03,Pk,d*.19,.125,.262,q,1.1,.6,.2);const m=ring(.022,.0075,Pk,d*.021,.125,.272,q,Math.PI);m.rotation.z=Math.PI;
   if(dog){const e=grp(d*.27,.4,-.01,q);sp(.105,D,d*.05,-.11,0,e,.5,1.5,.95);ears.push(e);}
   else{const e=grp(d*.2,.41,0,q);e.rotation.z=-d*.26;const o=add(new THREE.ConeGeometry(.135,.25,4),W,0,.06,0,e);o.rotation.y=Math.PI/4;o.scale.z=.7;const n=add(new THREE.ConeGeometry(.08,.165,3,1),Pk,0,.045,.055,e);n.scale.z=.3;ears.push(e);[-1,1].forEach(i=>{const y=box(.11,.011,.011,C,d*.37,.15+i*.032,.14,q);y.rotation.z=d*i*.2;});}});
  if(dog){sp(.075,D,-.12,.33,.19,q,1.2,1,.5);const a=cy(.01,.01,.16,K,0,.52,0,q);sp(.034,Pk,0,.61,0,q);}else if(!k)[0,-.085,.085].forEach(x=>box(.03,.1,.02,L,x,.375,.2,q).rotation.x=-.5);
  const tail=grp(0,.17,-.14,b);if(dog){limb([[0,0,0],[0,.08,-.08],[0,.2,-.1]],.03,W,tail);sp(.045,C,0,.22,-.1,tail);}else{limb([[0,0,0],[0,-.01,-.13],[0,.1,-.24],[0,.27,-.23],[0,.34,-.15]],.026,W,tail);sp(.04,Pk,0,.35,-.14,tail);}
  const halo=ring(.33,.013,C,0,.15,0,g),jet=add(new THREE.ConeGeometry(.075,.2,16,1,true),basic(PK,{transparent:true,opacity:.6,side:THREE.DoubleSide,depthWrite:false}),0,-.03,0,b);jet.rotation.x=Math.PI;
  const u=add(new THREE.PlaneGeometry(1.25,1.25),basic('#ffffff',{map:pad,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),0,.05,0,g);u.rotation.x=-Math.PI/2;
  [E,H,tail,...ears].forEach(o=>{join(o);o.traverse(z=>{z.userData.live=true;});});join(q);q.traverse(z=>{z.userData.live=true;});jet.userData.live=true;join(b);b.traverse(o=>{if(o.isMesh&&!o.material.isMeshBasicMaterial)o.castShadow=true;});H.visible=false;
  const [x,z]=botHome[k];g.position.set(x,0,z);bots.push({g,b,q,E,H,ears,tail,halo,jet,pad:u,dog,name,k,x,z,yaw:.8,sp:0,to:null,rest:1+k*1.5,happy:0,near:false,seen:0,bored:0,power:[.95,.6,.32][k],duty:null});});
 const hs=new THREE.Shape();hs.moveTo(0,-.12);hs.bezierCurveTo(-.2,.02,-.13,.17,0,.07);hs.bezierCurveTo(.13,.17,.2,.02,0,-.12);for(let i=0;i<6;i++){const o=add(new THREE.ShapeGeometry(hs,10),basic(i%2?PK:CY,{side:THREE.DoubleSide,transparent:true}),0,0,0,crew);o.visible=false;beat.push({o,t:9});}
 botPose(0,.016);};
/* how a robot floats, looks and blinks */
const botPose=(t,dt)=>bots.forEach(q=>{const j=q.happy>0?1:0;q.g.position.x=q.x;q.g.position.z=q.z;q.g.rotation.y=q.yaw+(j?Math.sin(Math.min(1,(3-q.happy)/.8)*Math.PI/2)*Math.PI*2:0);const y=.17+Math.sin(t*2.1+q.k*2)*.045+j*Math.abs(Math.sin(t*7))*.14;q.b.position.y=y;q.b.rotation.x=q.sp*.16;q.halo.position.y=.15+y;q.halo.rotation.set(Math.PI/2+Math.sin(t*1.4+q.k)*.2,Math.cos(t*1.4+q.k)*.2,0);
 q.q.rotation.set(q.near?-.16:Math.sin(t*.8+q.k)*.06,q.near?0:Math.sin(t*.6+q.k*2)*.35,Math.sin(t*(q.near?2.4:1.1)+q.k)*(q.near?.16:.05));q.E.visible=!j;q.H.visible=!!j;const e=(t+q.k*1.4)%3.7;q.E.scale.y=e<.15?Math.max(.1,Math.abs(e-.075)/.075):1;q.E.position.y=.2*(1-q.E.scale.y);
 q.tail.rotation.set(0,0,Math.sin(t*(q.dog?(j||q.near?15:8):2.6)+q.k)*(q.dog?.5:.35));q.ears.forEach((o,i)=>{o.rotation.x=q.dog?-q.sp*.35:0;o.rotation.z=(i?-1:1)*(q.dog?-.12-Math.abs(Math.sin(t*3+q.k))*.1-j*.5:.26+(((t*.7+q.k+i)%3)<.12?.25:0));});q.jet.scale.y=1+Math.sin(t*19+q.k)*.18+q.sp*.4;});
const botMove=(t,dt)=>{const p=bod.parent.position;bots.forEach(q=>{const dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz);q.happy=Math.max(0,q.happy-dt);q.bored=Math.max(0,q.bored-dt);botDuty(q,dt);q.near=!q.bored&&!q.duty&&inRoom()&&d<(q.near?2.2:1.7);q.seen=q.near&&!q.happy?q.seen+dt:0;if(q.seen>6+q.k){q.seen=0;q.bored=9;q.near=false;}
  let want=0,dir=null;if(q.near){dir=Math.atan2(dx,dz);q.to=null;q.rest=.8;}else if(q.to){const a=q.to.x-q.x,b=q.to.z-q.z;if(Math.hypot(a,b)<.15){q.to=q.way&&q.way.length?q.way.shift():null;q.rest=1.5+Math.random()*3.5;}else{dir=Math.atan2(a,b);want=q.duty?2.3:q.dog?1.7:1.25;}}
  else if(q.duty)dir=Q;
  else{q.rest-=dt;if(q.rest<0)for(let i=0;i<14;i++){const n={x:-5.6+Math.random()*15.4,z:-5.6+Math.random()*15.4};if(Math.hypot(n.x-q.x,n.z-q.z)>2&&room.free(n.x,n.z)&&room.clear({x:q.x,z:q.z},n)){q.to=n;break;}}}
  q.sp+=(want-q.sp)*Math.min(1,dt*4);if(dir!==null){q.yaw+=Math.atan2(Math.sin(dir-q.yaw),Math.cos(dir-q.yaw))*Math.min(1,dt*6);}
  if(want){const x=q.x+Math.sin(dir)*q.sp*dt,z=q.z+Math.cos(dir)*q.sp*dt;if(room.free(x,z)){q.x=x;q.z=z;}else{q.to=null;q.rest=.3;q.duty=null;}}
  [...bots.filter(o=>o!==q),p].forEach(o=>{const a=q.x-o.x,b=q.z-o.z,e=Math.hypot(a,b);if(e<.85&&e>.001){const k=Math.min(dt*3,.85-e),x=q.x+(a/e-b/e*.5)*k,z=q.z+(b/e+a/e*.5)*k;if(room.free(x,z)){q.x=x;q.z=z;}}});
  if(q.happy>0&&Math.random()<dt*3.4){const h=beat[nextBeat++%6];h.t=0;h.o.position.set(q.x+(Math.random()-.5)*.5,1.25,q.z+(Math.random()-.5)*.4);h.o.visible=true;}});
 beat.forEach(h=>{if(h.t>1.6){h.o.visible=false;return;}h.t+=dt;h.o.position.y+=dt*.65;h.o.quaternion.copy(cam.quaternion);h.o.scale.setScalar(Math.min(1,h.t*5)*1.15);h.o.material.opacity=Math.min(1,(1.6-h.t)*2);});botPose(t,dt);botParty(t,dt);};
const haze=new THREE.Fog('#9ccdec',40,110);
const daytime=()=>{
 const mats={},dm=(c,o)=>mats[c+(o?'+':'')]||(mats[c+(o?'+':'')]=new THREE.MeshLambertMaterial(Object.assign({color:c},o||{})));
 /* moving things: the parts of one boat or cloud are joined, unless they flap by themselves */
 const crisp=new Set(),cut=c=>{const m=dm(c);crisp.add(m);return m;},casts=g=>{g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return g;};
 const live=(g,loose)=>{if(g.isGroup&&!loose)join(g);g.traverse(o=>{o.userData.live=true;});return g;};
 /* W is turned towards the visitor: x runs left to right on the screen, z comes closer */
 const W=new THREE.Group();W.rotation.y=Math.PI/4;seaside.add(W);
 const group=(x,y,z,par)=>{const g=new THREE.Group();g.position.set(x,y,z);(par||W).add(g);return g;};
 const SEA=-1.9,SAND=-.6,LAWN=-.02,WIDE=1.26;
 const wob=a=>1+.05*Math.sin(3*a+1)+.035*Math.sin(5*a+2)+.015*Math.sin(9*a);
 const geoOf=(P,idx,C)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(C)g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(idx);g.computeVertexNormals();return g;};
 const land=(r0,r1,y0,y1,c,par)=>{const P=[0,y0,0],I=[],n=72;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,w=wob(a),x=Math.cos(a)*w,z=Math.sin(a)*w;P.push(x*r0,y0,z*r0,x*r1,y1,z*r1);const p=1+i*2,q=1+(i+1)%n*2;I.push(0,q,p,p,q,p+1,q,q+1,p+1);}
  const o=add(geoOf(P,I),cut(c),0,0,0,par||W);o.receiveShadow=true;return o;};
 const shore=(r,x,z,k)=>{const P=[],I=[],n=96;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,w=wob(a);[r,r+.22].forEach(q=>P.push(Math.cos(a)*w*q,0,Math.sin(a)*w*q));const p=i*2,q=(i+1)%n*2;I.push(p,q,p+1,q,q+1,p+1);}
  const m=basic('#ffffff',{transparent:true,opacity:.7,depthWrite:false}),o=live(add(geoOf(P,I),m,x,SEA+.04,z,W));parts.foam.push(m);dayTicks.push(t=>{const s=(t*.16+k)%1;o.scale.set((1.09-s*.09)*WIDE,1,1.09-s*.09);m.opacity=.75*Math.sin(s*Math.PI);});};


 parts.foam=[];
 /* water: light near the beach, deeper further out, with slow ripples */
 {const P=[],C=[],I=[],n=72,k=34,c=new THREE.Color(),stops=[[0,'#a9dcdc'],[16.3,'#a9dcdc'],[19.5,'#80c3d1'],[28,'#5da5c4'],[60,'#4a8db3'],[170,'#6aa5c6']].map(([r,h])=>[r,new THREE.Color(h)]);
  for(let j=0;j<=k;j++){const r=170*Math.pow(j/k,1.7);for(let i=0;i<n;i++){const a=i/n*Math.PI*2;P.push(Math.cos(a)*r,0,Math.sin(a)*r);const d=r*Math.hypot(Math.cos(a)/WIDE,Math.sin(a))/wob(Math.atan2(Math.sin(a),Math.cos(a)/WIDE));let q=1;while(q<stops.length-1&&d>stops[q][0])q++;c.copy(stops[q-1][1]).lerp(stops[q][1],Math.min(1,Math.max(0,(d-stops[q-1][0])/(stops[q][0]-stops[q-1][0]))));C.push(c.r,c.g,c.b);
    if(j<k){const u=j*n+i,v=j*n+(i+1)%n;I.push(u,v,u+n,v,v+n,u+n);}}}
  parts.water=live(add(geoOf(P,I,C),new THREE.MeshBasicMaterial({vertexColors:true}),0,SEA,0,W));
  const t=tex(canvas(512,512,q=>{q.strokeStyle='#ffffff';q.lineCap='round';for(let i=0;i<46;i++){const x=40+rnd()*432,y=20+rnd()*472,l=10+rnd()*24;q.globalAlpha=.35+rnd()*.65;q.lineWidth=2.5+rnd()*2.5;q.beginPath();q.moveTo(x-l,y);q.quadraticCurveTo(x-l/2,y-6,x,y);q.quadraticCurveTo(x+l/2,y+6,x+l,y);q.stroke();}}),false,26,26);t.anisotropy=4;
  const o=parts.ripple=live(add(new THREE.PlaneGeometry(340,340),basic('#ffffff',{map:t,transparent:true,opacity:.26,depthWrite:false}),0,SEA+.02,0,W));o.rotation.x=-Math.PI/2;
  dayTicks.push(s=>{t.offset.set(s*.004,Math.sin(s*.25)*.012);});}

 /* our island */
 [land(12.5,12.9,LAWN,SAND-.05,'#86ad66'),land(14.4,16.6,SAND,SEA-.5,'#e9c793')].forEach(o=>{o.scale.x=WIDE;});shore(15.9,0,0,0);shore(15.9,0,0,.5);


 /* plants */
 const frond=(()=>{const g=new THREE.PlaneGeometry(.62,2.3,2,6),v=g.attributes.position;for(let i=0;i<v.count;i++){const u=(v.getY(i)+1.15)/2.3,x=v.getX(i)*Math.sin(Math.min(1,u*1.25+.18)*Math.PI*.92);v.setXYZ(i,x,.55*Math.sin(u*2)-u*u*1.25-Math.abs(x)*.55,u*2.1);}g.computeVertexNormals();return g;})();
 const palm=(x,z,h,lean,y)=>{y=y===undefined?LAWN:y;const g=group(x,y,z);let px=0,py=0;for(let i=0;i<7;i++){const u=i/7,s=h/7,o=add(new THREE.CylinderGeometry(.13-.04*u,.17-.04*u,s*1.06,8),dm(i%2?'#a8764a':'#9a6a41'),px,py+s/2,0,g);o.rotation.z=-lean*u*.9;px+=Math.sin(lean*u*.9)*s;py+=Math.cos(lean*u*.9)*s;}
  for(let i=0;i<9;i++){const o=add(frond,dm(i%2?'#5da862':'#4b9457',{side:THREE.DoubleSide}),px,py-.02,0,g);o.rotation.set(0,i*.698+x,0);o.scale.setScalar(.95+rnd()*.25);}
  [0,2.1,4.2].forEach(a=>add(new THREE.SphereGeometry(.13,8,6),dm('#7d5a34'),px+Math.sin(a)*.16,py-.14,Math.cos(a)*.16,g));casts(g);};
 const tree=(x,z,s,y,par)=>{y=y===undefined?LAWN:y;const g=group(x,y,z,par);g.scale.setScalar(s);g.rotation.y=rnd()*6;add(new THREE.CylinderGeometry(.12,.17,1.3,7),dm('#7a5136'),0,.65,0,g);[[0,1.9,0,.95],[.55,1.55,.2,.62],[-.5,1.6,-.15,.66],[.05,2.5,-.05,.6]].forEach(([a,b,c,r],i)=>add(new THREE.SphereGeometry(r,20,14),dm(['#5da862','#4b9457','#5da862','#68b26a'][i]),a,b,c,g));casts(g);};
 const bush=(x,z,s,c)=>{const g=group(x,LAWN,z);g.scale.setScalar(s);[[0,.22,0,.42],[.38,.16,.1,.3],[-.36,.17,.08,.32]].forEach(([a,b,d,r],i)=>add(new THREE.SphereGeometry(r,16,12),dm(i?'#5da862':'#4b9457'),a,b,d,g));if(c)for(let i=0;i<9;i++){const a=rnd()*6.28,r=.08+rnd()*.34;add(new THREE.SphereGeometry(.085,6,5),dm(c),Math.cos(a)*r,.22+Math.sqrt(Math.max(.01,.18-r*r))*1.02,Math.sin(a)*r,g);}casts(g);};
 const garden=group(0,0,0,cosy);garden.rotation.y=Q;
 [[-10.3,-7.2,1.05],[-3.6,-10.9,1.1],[3.7,-11,1.1],[10.4,-7.1,1.05]].forEach(([x,z,k])=>tree(x,z,k,LAWN,garden));[[-13.4,-2.6,1.05],[13.5,-2.2,1.05]].forEach(a=>tree(...a));
 palm(-15.2,-1.9,4.4,-.4);palm(-16.8,1.6,3.5,-.5,SAND);palm(15.2,-2.2,4.5,.4);palm(16.4,-5.2,3.6,.5,SAND);palm(-14,6.6,3.1,-.45);
 /* low flower beds along the open sides, never tall enough to hide the room */
 beds.forEach(([x,z,k],i)=>{const c=['#f2c14e','#fbf7ef','#e4572e'];bush(-x-.1,z+.1,k,i%2?null:c[i/2]);if(i!==2&&i!==3)bush(x+.35,z-.05,k*.95,i%2?c[(i-1)/2]:null);});




 /* right beach: umbrella, deck chair and ball. Left beach: a jetty with a boat */
 {const g=group(16.2,SAND,4.4);g.rotation.y=-.35;g.scale.setScalar(.9);add(new THREE.CylinderGeometry(.05,.05,2.5,8),dm('#fffaf0'),0,1.25,0,g);for(let i=0;i<10;i++)add(new THREE.ConeGeometry(1.55,.62,2,1,true,i*Math.PI/5,Math.PI/5),dm(i%2?'#fffdf7':'#e4572e',{side:THREE.DoubleSide}),0,2.55,0,g);
  const c=group(.55,0,.75,g);box(.72,.09,1.15,dm('#3ec6b8'),0,.26,.1,c);const b=box(.72,.09,1,dm('#3ec6b8'),0,.24,-.78,c);b.position.set(0,.6,-.72);b.rotation.x=.95;[[-.3,-.35],[.3,-.35],[-.3,.55],[.3,.55]].forEach(([a,d])=>box(.07,.26,.07,dm('#c79a63'),a,0,d,c));
  add(new THREE.SphereGeometry(.24,18,12),dm('#f2c14e'),-1.1,.24,1.1,g);casts(g);}
 {const g=group(-17.4,SEA,6);g.rotation.y=-.25;for(let i=0;i<15;i++)box(.4,.08,1.3,dm(i%3?'#c99a63':'#bb8a54'),-i*.44,1.12,0,g);[0,-2.2,-4.4,-6.1].forEach(x=>[-.55,.55].forEach(z=>add(new THREE.CylinderGeometry(.08,.08,2.1,7),dm('#8c5a3c'),x,.5,z,g)));casts(g);}
 const hullShape=l=>{const s=new THREE.Shape();s.moveTo(-l/2,-.36);s.lineTo(l*.18,-.36);s.quadraticCurveTo(l*.42,-.3,l/2,0);s.quadraticCurveTo(l*.42,.3,l*.18,.36);s.lineTo(-l/2,.36);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:.34,bevelEnabled:false});g.rotateX(-Math.PI/2);return g;};
 const tri=(a,b,c)=>geoOf([...a,...b,...c],[0,1,2]);
 const boat=(x,z,c,sail,k)=>{const g=group(x,SEA,z);add(hullShape(2.1),dm(c),0,-.02,0,g);add(hullShape(1.8),dm('#fff6e2'),-.03,.03,0,g);
  if(sail){box(.05,2.7,.05,dm('#fffaf0'),.12,.3,0,g);const m=dm(sail,{side:THREE.DoubleSide});add(tri([.05,.6,0],[-1,.6,.18],[.05,2.85,0]),m,0,0,0,g);add(tri([.2,.6,0],[.95,.55,-.1],[.2,2.5,0]),dm('#fffdf7',{side:THREE.DoubleSide}),0,0,0,g);}
  else{box(.12,.05,.6,dm('#c79a63'),-.4,.34,0,g);box(.12,.05,.6,dm('#c79a63'),.2,.34,0,g);}
  live(g);dayTicks.push(t=>{g.position.y=SEA+Math.sin(t*1.3+k)*.05;g.rotation.x=Math.sin(t*1.1+k)*.05;if(sail){const s=t*.09+k;g.position.x=x+Math.sin(s)*3.4;g.position.z=z+Math.cos(s)*1.2;g.rotation.y=Math.atan2(Math.sin(s)*1.2,Math.cos(s)*3.4);}});};
 boat(-22,8.6,'#e4572e',null,0);boat(-35,-4,'#3b5878','#fbf7ef',1);boat(26,-1.5,'#e4572e','#fbf7ef',3.4);boat(-8,-33.4,'#3b5878','#f2c14e',2);

 /* the Penang Bridge */
 {const z=-19,y=.75,pale=dm('#f2e6d0'),road=dm('#66758a');box(112,.26,1.9,pale,-41,y,z,W);box(112,.03,1.5,road,-41,y+.26,z,W);[-.86,.86].forEach(d=>box(112,.16,.08,pale,-41,y+.26,z+d,W));
  for(let x=14;x>-96;x-=4)if(x<-28||x>-9)[-.6,.6].forEach(d=>add(new THREE.CylinderGeometry(.2,.24,2.8,8),pale,x,y-1.4,z+d,W));
  const rod=(a,b)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),o=add(new THREE.CylinderGeometry(.03,.03,A.distanceTo(B),4),dm('#fbf7ef'),0,0,0,W);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.sub(A).normalize());};
  [-24,-13].forEach(x=>{[-1.05,1.05].forEach(d=>{box(.5,10.4,.42,pale,x,SEA-.3,z+d,W);for(let i=1;i<7;i++)[-1,1].forEach(q=>rod([x,8-(6-i)*.34,z+d],[x+q*i*.88,y+.3,z+d*.84]));});box(.42,.4,2.1,pale,x,7.2,z,W);box(.42,.4,2.1,pale,x,3.6,z,W);box(1.5,.7,3.3,dm('#dccdb2'),x,SEA-.2,z,W);});
  parts.road=[];['#e4572e','#fbf7ef','#f2c14e','#3ec6b8','#e4572e','#7b5fd0','#f2c14e'].forEach((c,i)=>{const g=group(0,y+.3,z+(i%2?.38:-.38));box(.62,.17,.32,dm(c),0,.04,0,g);box(.34,.14,.28,dm('#26364a'),-.03,.21,0,g);live(g);const d=i%2?1:-1,p=t=>{g.position.x=d*(((i*17+t*2.6)%58)-29)-15;};p(0);parts.road.push(g);dayTicks.push(p);});}

 /* the hills of Penang island, with a row of old town houses by the water */
 const hill=(x,z,r,h,c,par)=>{const g=new THREE.SphereGeometry(1,40,28),v=g.attributes.position;for(let i=0;i<v.count;i++){const a=v.getX(i),b=v.getZ(i),k=1+.07*Math.sin(a*4+x)*Math.cos(b*3.4+z);v.setXYZ(i,a*k,v.getY(i)*k,b*k);}g.computeVertexNormals();const o=add(g,dm(c),x,SAND,z,par);o.scale.set(r,h,r*.85);return o;};
 {const g=group(23,0,-21);g.scale.set(1,1,1);const a=land(8.6,8.9,-.5,-.9,'#86ad66',g),b=land(9.6,11,-.85,SEA-.5,'#e9c793',g);a.scale.z=b.scale.z=.8;
  hill(1.5,-3.2,5,6.2,'#5f9d62',g);hill(-3.6,-2.6,3.6,3.7,'#6fab69',g);hill(5.2,-1.2,3,3.4,'#67a465',g);
  const town=parts.town=group(0,0,0,g);['#f2e6d0','#f2c14e','#fbf7ef','#7fc4bd','#f2e6d0','#f0a77f'].forEach((c,i)=>{const x=-5.4+i*1.42,h=1.25+(i%3)*.22,q=group(x,-.5,3.1+Math.sin(i)*.12,town);box(1.3,h,1.3,dm(c),0,0,0,q);const f=add(new THREE.CylinderGeometry(.0001,.98,.62,4,1),cut('#c9532f'),0,h+.31,0,q);f.rotation.y=Math.PI/4;[-.34,0,.34].forEach(a=>box(.2,.34,.03,dm('#3b5878'),a,h-.55,.66,q));box(1.3,.05,.34,dm('#fffaf0'),0,.56,.8,q);[-.34,.34].forEach(a=>box(.3,.42,.03,dm('#8a5a3a'),a,.02,.66,q));});
  [[-6.6,1.2],[3.9,2.9],[5.2,2.2],[-7.1,-.4],[6.4,.8]].forEach(([x,z])=>tree(x,z,.75,-.5,g));
  /* lighthouse */
  [[.62,.55,'#fffdf7'],[.55,.48,'#e4572e'],[.48,.41,'#fffdf7'],[.41,.35,'#e4572e']].forEach(([p,q,c],i)=>add(new THREE.CylinderGeometry(q,p,.95,14),dm(c),-8,-.5+.47+i*.95,2.7,g));add(new THREE.CylinderGeometry(.27,.27,.42,10),dm('#fff2b8',{emissive:'#ffdf7a',emissiveIntensity:.5}),-8,3.5,2.7,g);add(new THREE.ConeGeometry(.46,.5,12),dm('#c9431f'),-8,3.95,2.7,g);}
 [[-38,-46,14,8,'#6fa58c'],[-56,-46,15,6,'#7bb09a'],[4,-56,17,6.5,'#7bb09a'],[27,-52,16,10,'#6fa58c'],[48,-46,14,7,'#7bb09a'],[62,-20,11,5,'#7bb09a'],[-68,-14,11,5,'#7bb09a']].forEach(([x,z,r,h,c])=>{hill(x,z,r,h,c,W).position.y=SEA;});

 /* the pier at the end of the sandy road, with the boat that takes visitors around the island */
 const seedWas=seed;
 {const g=group(0,0,0),wood=['#c99a63','#bb8a54'];for(let i=0;i<14;i++)box(1.7,.1,.37,dm(wood[i%3?0:1]),0,-.12,12.55+i*.4,g);[-.7,.7].forEach(x=>{box(.12,.14,5.6,dm('#a8764a'),x,-.26,15.15,g);[12.7,14.4,16.1,17.75].forEach((z,i)=>{const h=i?.75:.6;add(new THREE.CylinderGeometry(.1,.11,2.6+h,9),dm('#8c5a3c'),x*1.24,-2+(1.3+h/2),z,g);add(new THREE.SphereGeometry(.13,12,8),dm('#fffaf0'),x*1.24,-.7+h,z,g);});});
  [-1,1].forEach(d=>[[12.7,14.4],[14.4,16.1],[16.1,17.75]].forEach(([a,b])=>(d>0||a<16)&&limb([[d*.87,.02,a],[d*.87,-.2+.05,(a+b)/2],[d*.87,.02,b]],.03,dm('#f2e6d0'),g)));
  const s=group(-1.75,0,11.75,g);[-.62,.62].forEach(x=>box(.1,1.35,.1,dm('#8c5a3c'),x,-.05,0,s));box(1.75,.66,.09,dm('#a8643c'),0,.95,0,s);const c=canvas(420,150,()=>{}),q=c.getContext('2d'),m=tex(c),draw=()=>{q.fillStyle='#fff6e2';q.fillRect(0,0,420,150);q.fillStyle='#c9431f';q.font='700 74px Gabarito,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('Boat ride',210,80);m.needsUpdate=true;};draw();if(document.fonts)document.fonts.load('700 74px Gabarito').then(draw,()=>{});const o=add(new THREE.PlaneGeometry(1.6,.55),basic('#ffffff',{map:m}),0,1.28,.055,s);o.userData.live=true;casts(g);}
 /* the boat. The front is +z, the water is at 0 */
 {const g=parts.boat=group(0,SEA,18.95),n=22,L=4.4,wide=s=>.86*(s<.5?.84+.16*Math.sin(s*Math.PI):Math.pow(Math.max(0,1-Math.pow((s-.5)*2,2.3)),.7)),top=s=>.66+.42*s*s,at=(f,s)=>{const [x,y]=f(s);return [x,y,(s-.5)*L+(y-.3)*.35*s*s];},
  skin=(f1,f2,c)=>[-1,1].forEach(d=>{const P=[],I=[];for(let i=0;i<=n;i++){const a=at(f1,i/n),b=at(f2,i/n);P.push(a[0]*d,a[1],a[2],b[0]*d,b[1],b[2]);if(i<n){const k=i*2;I.push(...(d>0?[k,k+1,k+2,k+1,k+3,k+2]:[k,k+2,k+1,k+1,k+2,k+3]));}}add(geoOf(P,I),dm(c,{side:THREE.DoubleSide}),0,0,0,g);}),
  A=s=>[wide(s),top(s)],B=s=>[wide(s)*.95,top(s)-.2],C=s=>[wide(s)*.72,.02+.3*s*s*s],K=s=>[0,-.22+.4*s*s*s],F=s=>[wide(s)*.88,.3+.25*s*s*s],M=s=>[0,.3+.25*s*s*s];
  skin(A,B,'#fffaf0');skin(B,C,'#e4572e');skin(C,K,'#b8431f');skin(F,M,'#d2a570');
  const back=new THREE.Shape();[[-1,A],[-1,C],[0,K],[1,C],[1,A]].forEach(([d,f],i)=>{const [x,y]=f(0);back[i?'lineTo':'moveTo'](d*x,y);});add(new THREE.ShapeGeometry(back),dm('#e4572e',{side:THREE.DoubleSide}),0,0,at(A,0)[2]+.02,g);
  [-1,1].forEach(d=>{const p=[];for(let i=0;i<=n;i++){const a=at(A,i/n);p.push([a[0]*d,a[1],a[2]]);}limb(p,.055,dm('#a8643c'),g);});limb([[-.72,.66,-2.2],[0,.67,-2.21],[.72,.66,-2.2]],.055,dm('#a8643c'),g);
  /* the front deck, a windscreen, the wheel and two seats */
  {const P=[],I=[];for(let i=0;i<=10;i++){const a=at(A,.68+i*.032);P.push(-a[0],a[1]-.02,a[2],a[0],a[1]-.02,a[2]);if(i<10){const k=i*2;I.push(k,k+2,k+1,k+1,k+2,k+3);}}add(geoOf(P,I),dm('#c79a63',{side:THREE.DoubleSide}),0,0,0,g);}
  box(1.36,.5,.1,dm('#c79a63'),0,.36,.8,g);const w=box(1.3,.42,.04,new THREE.MeshLambertMaterial({color:'#d8f1f7',transparent:true,opacity:.55}),0,.86,.78,g);w.rotation.x=-.35;const wheel=ring(.2,.032,dm('#8a5a3a'),0,.84,.62,g);wheel.rotation.x=-.5;
  [[-.28,'#3ec6b8'],[-1.45,'#3ec6b8']].forEach(([z,c])=>{box(1.24,.26,.46,dm('#fffaf0'),0,.32,z,g);soft(1.2,.44,.1,.06,dm(c),0,.62,z,g).rotation.x=Math.PI/2;});soft(1.2,.46,.12,.08,dm('#3ec6b8'),0,.86,-1.72,g);
  /* a flag, a lifebuoy and a little motor */
  cy(.022,.022,1.2,dm('#fffaf0'),.62,1.15,-2.05,g);const flag=parts.flag=add(tri([0,.5,0],[0,.1,0],[0,.3,-.72]),dm('#f2c14e',{side:THREE.DoubleSide}),.62,1.22,-2.05,g);flag.userData.live=true;
  const life=group(0,.3,-2.26,g);for(let i=0;i<8;i++){const o=ring(.2,.062,dm(i%2?'#fffaf0':'#e4572e'),0,0,0,life,Math.PI/4);o.rotation.z=i*Math.PI/4;}box(.26,.3,.3,dm('#3b5878'),-.42,.5,-2.38,g);box(.12,.75,.14,dm('#3b5878'),-.42,-.2,-2.42,g);
  casts(g);live(g);
  const zone=add(new THREE.BoxGeometry(5,3,3.4),new THREE.MeshBasicMaterial({visible:false}),0,-.6,18.2,W);zone.userData={live:true,raw:true,run:()=>rideBoat(),spot:[17*Math.SQRT1_2,17*Math.SQRT1_2],on:()=>inRoom()&&!dark&&!calm};room.picks.push(zone);
  /* foam behind the boat: two lines that open, and a soft middle */
  const N=70,t=new THREE.BufferGeometry(),I=[];for(let r=0;r<3;r++)for(let i=0;i<N-1;i++){const k=(r*N+i)*2;I.push(k,k+1,k+2,k+1,k+3,k+2);}t.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*18),3));t.setAttribute('color',new THREE.BufferAttribute(new Float32Array(N*24).fill(1),4));t.setIndex(I);const o=new THREE.Mesh(t,basic('#ffffff',{vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide}));o.frustumCulled=false;o.visible=false;o.userData={live:true,raw:true};o.position.y=SEA+.06;W.add(o);parts.wake={N,t,o,pts:[]};}
 /* two dolphins swim along on the open sea */
 parts.dolphins=[0,1].map(i=>{const g=group(0,-9,0),k=dm('#6d8fb0'),b=dm('#e4eef2');sp(.36,k,0,0,0,g,.8,.82,2.5);sp(.33,b,0,-.08,.06,g,.72,.75,2.3);sp(.13,k,0,-.03,.98,g,.8,.6,1.9);{const f=add(new THREE.ConeGeometry(.17,.42,4),k,0,.42,-.12,g);f.scale.x=.3;f.rotation.x=-.5;}[-1,1].forEach(d=>{sp(.035,dm('#26364a'),d*.24,.05,.62,g);const f=sp(.2,k,d*.34,-.16,.22,g,1.1,.16,.5);f.rotation.z=d*-.6;f.rotation.y=d*.5;const u=sp(.24,k,d*.2,0,-1.12,g,1.1,.14,.55);u.rotation.y=d*-.55;});g.scale.setScalar(1.15);casts(g);live(g);g.visible=false;
  const m=basic('#ffffff',{transparent:true,opacity:0,depthWrite:false}),r=add(new THREE.RingGeometry(.62,.86,32),m,0,SEA+.07,0,W);r.rotation.x=-Math.PI/2;r.userData={live:true,raw:true};r.visible=false;return {g,r,m,c:i*.5,out:false};});
 /* the city across the water, behind the bridge. It is only seen well from the boat */
 {const c=group(0,0,0),Y=-.95;parts.panes=dm('#5b86a8');box(35,1.4,9.5,dm('#e6d8bd'),-9.5,Y-1.4,-42.2,c);box(35.2,.16,.4,dm('#c9b48e'),-9.5,Y-.02,-37.4,c);for(let i=0;i<18;i++){cy(.07,.07,.42,dm('#8c5a3c'),-26.5+i*2,Y+.2,-37.4,c);if(i<17)limb([[-26.5+i*2,Y+.36,-37.4],[-25.5+i*2,Y+.22,-37.4],[-24.5+i*2,Y+.36,-37.4]],.022,dm('#fffaf0'),c);}
  /* old town houses by the water, with arches, shutters and red roofs */
  const coat=['#f2c14e','#fbf7ef','#7fc4bd','#f0a77f','#9cc3e0','#f7dc9c','#e58c7a'],roof=cut('#c9532f');for(let i=0;i<12;i++){const x=-20+i*1.72,h=2.1+(i*5%3)*.32,g=group(x,Y,-39.6,c),k=dm(coat[i*3%7]);box(1.62,h,1.9,k,0,0,0,g);const f=add(new THREE.CylinderGeometry(.0001,1.24,.72,4,1),roof,0,h+.36,0,g);f.rotation.y=Math.PI/4;f.scale.z=1.12;box(1.66,.09,.5,dm('#fffaf0'),0,.95,1.05,g);[-.68,.68].forEach(a=>box(.14,.95,.14,dm('#fffaf0'),a,0,1.22,g));box(1.3,.78,.05,dm('#8a5a3a'),0,.02,.95,g);[-.46,0,.46].forEach(a=>{box(.3,.56,.05,dm(i%2?'#3b5878':'#2f8f86'),a,h-.82,.96,g);box(.36,.06,.1,dm('#fffaf0'),a,h-.9,.97,g);});}
  /* taller pastel towers with bands of windows and balconies */
  [[-22,-43.6,2.4,7.6,'#fbf7ef'],[-18.7,-44.6,2.1,9.8,'#9cc3e0'],[-15.6,-43.2,2.3,6.4,'#f7dc9c'],[-9.2,-43.4,2.4,7.2,'#f0a77f'],[-6,-44.6,2.2,10.4,'#fbf7ef'],[-2.9,-43.3,2.3,8,'#7fc4bd'],[.2,-44.4,2,6,'#f2e6d0'],[-25.2,-44.3,2.1,5.6,'#e8b6a4']].forEach(([x,z,w,h,k],j)=>{const g=group(x,Y,z,c);box(w,h,w,dm(k),0,0,0,g);for(let y=.8;y<h-.4;y+=.72){box(w+.05,.32,w*.8,dm('#5b86a8'),0,y,0,g);box(w*.8,.32,w+.05,dm('#5b86a8'),0,y,0,g);if(j%2)box(w*.5,.1,w+.42,dm('#fffaf0'),0,y-.12,0,g);}box(w+.16,.14,w+.16,dm('#fffaf0'),0,h,0,g);if(j%3===0)box(w*.4,.5,w*.4,dm('#d9c9a8'),.2,h,0,g);else sp(.42,dm('#5da862'),-.3,h+.3,.3,g);});
  /* the round tower in the middle */
  {const g=group(-12.4,Y,-44.4,c);add(new THREE.CylinderGeometry(1.75,1.75,13.5,14),dm('#f2e6d0'),0,6.75,0,g);for(let y=1.2;y<13;y+=.66)add(new THREE.CylinderGeometry(1.79,1.79,.3,14),dm('#5b86a8'),0,y,0,g);add(new THREE.CylinderGeometry(1.95,1.95,.3,14),dm('#e4572e'),0,13.6,0,g);add(new THREE.CylinderGeometry(1.1,1.3,.8,14),dm('#fffaf0'),0,14.1,0,g);cy(.05,.05,1.9,dm('#c9431f'),0,15.3,0,g);box(4.6,1.5,3.2,dm('#fbf7ef'),0,0,0,g);box(4.66,.34,3.26,dm('#5b86a8'),0,.75,0,g);}
  /* the clock tower on the quay */
  {const g=group(2,Y,-39.2,c);box(1.7,.4,1.7,dm('#d9c9a8'),0,0,0,g);box(1.15,1.9,1.15,dm('#fffaf0'),0,.4,0,g);box(1.34,.14,1.34,dm('#d9c9a8'),0,2.3,0,g);box(1,1.6,1,dm('#fffaf0'),0,2.44,0,g);box(1.2,.14,1.2,dm('#d9c9a8'),0,4.04,0,g);[[0,.51,0],[.51,0,Math.PI/2]].forEach(([x,z,r])=>{const o=add(new THREE.CircleGeometry(.34,24),dm('#fff6e2'),x,3.35,z,g),e=ring(.34,.04,dm('#3b5878'),x,3.35,z,g);o.position.z+=x?0:.01;o.position.x+=x?.01:0;o.rotation.y=e.rotation.y=r;});box(.04,.24,.02,dm('#26364a'),0,3.35,.53,g);const o=box(.17,.04,.02,dm('#26364a'),.07,3.33,.53,g);o.rotation.z=.2;sp(.56,dm('#e0b04a'),0,4.18,0,g,1,1.05,1);cy(.03,.03,.5,dm('#e0b04a'),0,4.95,0,g);}
  /* a pagoda on its own green hill */
  {hill(9.6,-44,6.2,4.4,'#6fab69',c).position.y=SEA;const g=group(9.6,2.1,-42.6,c);for(let i=0;i<6;i++){const r=1.25-i*.15,y=i*.98;add(new THREE.CylinderGeometry(r*.8,r*.86,.8,8),dm(i%2?'#f7dc9c':'#fffaf0'),0,y+.4,0,g);add(new THREE.CylinderGeometry(r*.72,r*1.3,.26,8),cut('#d9772f'),0,y+.88,0,g);}add(new THREE.CylinderGeometry(.03,.3,.9,8),dm('#e0b04a'),0,6.3,0,g);sp(.13,dm('#e0b04a'),0,6.8,0,g);[[-2.4,1.2],[2.3,1.3],[-3.4,-.4],[3.5,0]].forEach(([x,z])=>tree(9.6+x,-42.4+z,.8,.9-Math.abs(x)*.12,c));}
  /* the big wheel turns slowly */
  {const g=group(-24.4,Y,-39.2,c),steel=dm('#fffaf0');[-1,1].forEach(d=>[-1,1].forEach(e=>limb([[d*1.7,0,e*.75],[d*.85,1.95,e*.6],[0,3.9,e*.45]],.09,steel,g)));box(4.4,.16,2,dm('#d9c9a8'),0,0,0,g);
   const w=group(0,3.9,0,g);[-.32,.32].forEach(z=>{ring(3.15,.06,dm('#e4572e'),0,0,z,w);ring(2.2,.035,steel,0,0,z,w);for(let i=0;i<5;i++){const o=box(6.2,.05,.05,steel,0,-.025,z,w);o.position.y=0;o.rotation.z=i*Math.PI/5;}});const hub=cy(.24,.24,1,dm('#e4572e'),0,0,0,w);hub.rotation.x=Math.PI/2;live(w);
   const cab=['#e4572e','#f2c14e','#3ec6b8','#7b5fd0','#f0a77f'],cabs=[...Array(10)].map((_,i)=>{const q=group(0,0,0,g);box(.62,.34,.6,dm(cab[i%5]),0,-.62,0,q);box(.66,.09,.64,dm('#fffaf0'),0,-.12,0,q);[-.27,.27].forEach(x=>box(.05,.2,.5,steel,x,-.3,0,q));return live(q);}),turn=t=>{w.rotation.z=t*.16;cabs.forEach((q,i)=>{const a=t*.16+i*Math.PI/5;q.position.set(Math.cos(a)*3.15,3.9+Math.sin(a)*3.15,0);});};turn(0);dayTicks.push(turn);}
  /* people who wave from the quay */
  [[-16.8,'#e4572e'],[-15.9,'#3ec6b8'],[-8.6,'#f2c14e'],[-4.4,'#7b5fd0'],[-3.6,'#e4572e'],[-.6,'#3b5878']].forEach(([x,k],i)=>{const g=group(x,Y,-37.95,c);cy(.12,.19,.46,dm(k),0,.42,0,g);cy(.1,.1,.22,dm('#3b5878'),0,.1,0,g);sp(.19,dm('#f3c9a5'),0,.82,0,g);sp(.2,dm('#3a2a24'),0,.87,-.04,g);[-1,1].forEach(d=>{const a=limb([[d*.14,.6,0],[d*.3,.8,.02],[d*.27,1.05,.04]],.045,dm('#f3c9a5'),g);});live(g);dayTicks.push(t=>{g.position.y=Y+Math.abs(Math.sin(t*3+i))*.14;g.rotation.z=Math.sin(t*3+i)*.1;});});
  [-21.4,-13.2,-10.4,-1.8,4.6].forEach((x,i)=>palm(x,-38.3,2.5+(i%3)*.35,i%2?.18:-.18,Y));[[5.6,-41,.8],[4,-43,1],[-27,-41.5,.9]].forEach(([x,z,s])=>tree(x,z,s,Y,c));
  boat(-13.5,-35.9,'#3ec6b8',null,5);boat(-5.5,-35.9,'#f2c14e',null,6.3);}
 seed=seedWas;

 /* sky life: clouds and gulls */
 parts.clouds=[];
 const cloudM=new THREE.MeshLambertMaterial({color:'#ffffff',emissive:'#dbe9f2',emissiveIntensity:.35});
 [[-30,6,-27,1.1],[-8,7.5,-34,1.4],[16,7,-31,1.2],[38,8,-34,1.4]].forEach(([x,y,z,s],i)=>{const g=group(x,y,z);parts.clouds.push({g,y});g.scale.setScalar(s);[[0,0,0,1.15],[1.15,-.18,.1,.85],[-1.2,-.2,.05,.8],[.5,.42,-.15,.8],[-.55,.32,.1,.72],[2,-.35,0,.5],[-2,-.36,0,.45]].forEach(([a,b,c,r])=>{add(new THREE.SphereGeometry(r,16,12),cloudM,a,b,c,g).scale.y=.72;});live(g);
  /* the two near clouds only sway, so they never drift in front of the room */
  dayTicks.push(t=>{g.position.x=z>0?x+Math.sin(t*.12+i)*1.4:((x+44+t*(.32+i*.03))%88)-44;});});
 for(let i=0;i<3;i++){const g=group(0,0,0),m=basic('#ffffff',{side:THREE.DoubleSide});parts.foam.push(m);const L=add(tri([0,0,.14],[0,0,-.14],[-.62,0,-.1]),m,0,0,0,g),Q=add(tri([0,0,.14],[.62,0,-.1],[0,0,-.14]),m,0,0,0,g);live(g,true);
  const r=13+i*1.7,v=.13+.015*i,p=t=>{const a=t*v+i*1.9;g.position.set(Math.cos(a)*r*1.15-1,3.2+i*.5+Math.sin(t*.7+i)*.3,Math.sin(a)*r*.3-21);g.rotation.y=-a+(0);const f=Math.sin(t*6+i*2)*.5+.15;L.rotation.z=-f;Q.rotation.z=f;};p(0);dayTicks.push(p);}

 /* the huts: bamboo posts, palm leaf roofs, painted wood and woven things */
 const std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o||{})),mesh=(hex,test)=>find(hex,test).map(m=>m.o),solid=(o,m)=>{o.material=m;return o;},shady=g=>{g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true;});return g;};
 shell.forEach(o=>{o.visible=false;});lamp.intensity=0;glow.intensity=0;
 {const tone={'#8c5a3c':'#b98350','#6b4430':'#a06f43','#6d7f8c':'#c08c58','#4a5864':'#fbf3e2','#1b1b1f':'#84522f','#26262b':'#97613a','#3a2a20':'#6d4226','#7a5c3e':'#d9b67c','#f2e6d0':'#fffaf0','#16222c':'#a06f43'};
  const swap=new Map(),walk=o=>{if(own.has(o)||o===bod)return;if(o.isMesh&&!Array.isArray(o.material)&&!glowing.includes(o.material)&&!o.material.isMeshBasicMaterial){const m=o.material,n=tone['#'+m.color.getHexString()];if(n){if(!swap.has(m)){const k=m.clone();k.color.set(n);swap.set(m,k);}o.material=swap.get(m);}}o.children.forEach(walk);};walk(scene);}
 const teal=std('#4fa9a2'),wood=std('#a8764a'),bamboo=std('#d3a964'),knot=std('#b58a4b'),cream=std('#fbefd6'),creamD=std('#f1e1c2'),tan=['#c89a68','#bd8e5c','#d0a574'].map(k=>std(k)),straw=['#d9b46c','#cba55d','#e2c07c','#c29a54'].map(k=>std(k));
 mesh('#f2e6d0',g=>g.depth===3.2).forEach(o=>solid(o,teal));mesh('#f5c542',g=>g.depth===1.34).forEach(o=>solid(o,wood));mesh('#e4572e',g=>g.width===1.3).forEach(o=>solid(o,teal));
 const cane=(x,y,z,l,r,ax,par)=>{const g=group(x,y,z,par);if(ax==='x')g.rotation.z=-Math.PI/2;add(new THREE.CylinderGeometry(r,r,l,12),bamboo,0,l/2,0,g);for(let i=.02;i<l;i+=.95)add(new THREE.CylinderGeometry(r*1.14,r*1.14,.07,12),knot,0,i+.03,0,g);};
 /* a palm leaf roof, sloping down to the back */
 const roof=(w,d,y,par)=>{const n=Math.round(w/.3),rows=Math.ceil(d/.5);for(let r=0;r<rows;r++)for(let i=0;i<=n;i++){const l=.78+rnd()*.26,o=add(new THREE.BoxGeometry(.33,.09,l),pick(straw),-w/2+i*w/n+(r%2?.08:-.06),y-r*.13-l*.12,.32-r*.5-l/2,par);o.rotation.x=-.25-rnd()*.05;}};
 /* frame of each hut: the front looks to +z */
 const front=(id,x,z)=>{const g=group(x,0,z,extra[id]);if(isle[id][5])g.rotation.y=Math.PI/2;return g;};
 const patio=(w,z0,z1,par)=>{for(let z=z0,i=0;z<z1;z+=.36,i++)box(w,.05,.33,tan[i%3],0,-.035,z+.17,par);};
 const wall=(w,y0,y1,par)=>{for(let y=y0,i=0;y<y1-.05;y+=.38,i++)box(w,.36,.08,i%2?cream:creamD,0,y,-.1,par);};
 {const g=front('about',-6.98,4.1);patio(4.1,-.3,1.5,g);wall(3.7,.75,3.4,g);[-1.95,1.95].forEach(x=>cane(x,-.05,-.08,4.45,.12,'',g));cane(-2.2,4.38,-.05,4.4,.1,'x',g);roof(4.7,1.5,4.62,g);}
 {const g=front('awards',-6.95,-1.8);patio(5,-.3,1.5,g);[-2.45,2.45].forEach(x=>cane(x,-.05,-.08,4.45,.12,'',g));cane(-2.7,4.38,-.05,5.4,.1,'x',g);roof(5.7,1.5,4.62,g);}
 {const g=front('experience',-3.6,-7);patio(4,-.3,2,g);wall(3.6,1.3,3.45,g);[-1.9,1.9].forEach(x=>cane(x,-.05,-.08,4.45,.12,'',g));cane(-2.15,4.38,-.05,4.3,.1,'x',g);roof(4.6,1.5,4.62,g);}
 /* the piano stands on a round stage under a string of lights */
 {const g=front('music',1,-6.95);const o=add(new THREE.CylinderGeometry(2.55,2.55,.06,56),[wood,std('#ffffff',{map:tex(canvas(512,512,(q,w)=>{for(let i=0;i<14;i++){q.fillStyle=['#c89a68','#bd8e5c','#d0a574'][i%3];q.fillRect(0,i*w/14,w,w/14);q.fillStyle='#94683f';q.fillRect(0,i*w/14,w,3);}}))}),wood],0,-.015,1.05,g);o.rotation.y=0;[-2.1,2.1].forEach(x=>cane(x,-.05,-.1,4.5,.12,'',g));cane(-2.35,4.4,-.1,4.7,.1,'x',g);
  const bulb=std('#fff2b8',{emissive:'#ffd98a',emissiveIntensity:.7});for(let i=1;i<12;i++){const u=i/12,x=-2.1+4.2*u,y=4.3-Math.sin(u*Math.PI*3)**2*.22;add(new THREE.SphereGeometry(.075,10,8),bulb,x,y+.32,.05,g);}}
 /* by day the door is an open-air telephone: a red back board with a round hood and two short sides */
 spots.contact.traverse(o=>{if(o.isMesh&&o.userData.st==='contact'&&o.geometry.type!=='PlaneGeometry')o.visible=false;});
 {const g=front('contact',5.2,-7),red=std('#d8402a',{roughness:.55,side:THREE.DoubleSide}),dark=std('#b93321',{roughness:.6}),pale=std('#f6ead2'),ink=std('#26303d',{roughness:.5}),steel=std('#c3ccd3',{roughness:.4});patio(3,-1.5,1.5,g);
  box(2.3,.16,1.15,dark,0,-.03,-.5,g);box(2.1,3.25,.14,red,0,.1,-.92,g);box(1.72,2.5,.05,pale,0,.7,-.83,g);
  /* short sides with a rounded front, so it stays open */
  {const f=new THREE.Shape();f.moveTo(0,0);f.lineTo(.12,0);f.quadraticCurveTo(.4,.1,.42,.7);f.quadraticCurveTo(.45,1.5,.9,2.05);f.lineTo(0,2.05);const e=new THREE.ExtrudeGeometry(f,{depth:.1,bevelEnabled:false,curveSegments:12});[-1.05,.95].forEach(x=>{const o=add(e,red,x,1.3,-.95,g);o.rotation.y=-Math.PI/2;o.position.x=x+.1;});}
  /* hood */
  {const o=add(new THREE.CylinderGeometry(1.05,1.05,.98,40,1,true,-Math.PI/2,Math.PI),red,0,3.33,-.46,g);o.rotation.x=-Math.PI/2;const q=add(new THREE.CircleGeometry(1.05,40,0,Math.PI),red,0,3.33,-.94,g);q.scale.y=1;const rim=add(new THREE.TorusGeometry(1.05,.05,10,40,Math.PI),dark,0,3.33,.03,g);rim.scale.y=1;}
  /* the telephone, a shelf and a phone book */
  box(.8,1.15,.24,ink,.12,1.5,-.7,g);box(.62,.3,.05,steel,.12,2.24,-.57,g);for(let i=0;i<12;i++)box(.12,.1,.05,steel,-.04+(i%3)*.16,1.72+(i/3|0)*.125,-.57,g);
  box(.15,.72,.15,ink,-.5,1.72,-.62,g);[1.68,2.32].forEach(y=>box(.23,.2,.27,ink,-.5,y,-.58,g));
  add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.5,1.7,-.55),new THREE.Vector3(-.3,1,-.4),new THREE.Vector3(0,1.5,-.6)),16,.03,6),steel,0,0,0,g);
  box(1.7,.09,.55,wood,0,1.2,-.6,g);box(.42,.1,.34,std('#f2c14e'),.52,1.29,-.52,g);}
 Object.values(extra).forEach(g=>{join(g);shady(g).traverse(o=>{if(o.isMesh&&o.material.transparent)o.castShadow=false;});});
 /* sandy roads from the rug in the middle to every hut, and one down to the beach */
 const sandy=dm('#e9c793'),trod=[],spotOn=(r,x,z)=>{const o=add(new THREE.CircleGeometry(r,48),sandy,x,.004,z,garden);o.rotation.x=-Math.PI/2;o.receiveShadow=true;};
 const road=(x0,z0,x1,z1,b,w,par)=>{const P=[],I=[],n=30,mx=(x0+x1)/2-(z1-z0)*b,mz=(z0+z1)/2+(x1-x0)*b;for(let i=0;i<=n;i++){const t=i/n,x=(1-t)*(1-t)*x0+2*t*(1-t)*mx+t*t*x1,z=(1-t)*(1-t)*z0+2*t*(1-t)*mz+t*t*z1,dx=2*(1-t)*(mx-x0)+2*t*(x1-mx),dz=2*(1-t)*(mz-z0)+2*t*(z1-mz),d=Math.hypot(dx,dz)||1;trod.push([x,z]);P.push(x-dz/d*w,0,z+dx/d*w,x+dz/d*w,0,z-dx/d*w);if(i<n){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2);}}add(geoOf(P,I),dm('#e9c793',{side:THREE.DoubleSide}),0,.002,0,par||garden).receiveShadow=true;};
 spotOn(3.8,0,.42);room.S.forEach((s,i)=>{if(!isle[s.id])return;const [x,z]=toIsle(s.id,...homes[i]),u=(x-z)*Math.SQRT1_2,v=(x+z)*Math.SQRT1_2;road(0,.42,u,v,0,.6);spotOn(1,u,v);});
 road(0,2,.3,12.4,.05,.65,W);
 /* small tufts of grass and tiny flowers, so the open grass is not bare */
 {const g=group(0,0,0,garden),blade=new THREE.ConeGeometry(.045,.3,5);let n=0,k=0;while(n<40&&k++<600){const a=rnd()*6.28,r=4+rnd()*8,u=Math.cos(a)*r,v=Math.sin(a)*r*.8;if(!onIsle((u+v)*Math.SQRT1_2,(v-u)*Math.SQRT1_2)||trod.some(([x,z])=>Math.hypot(x-u,z-v)<1.1)||Object.values(isle).some(a=>Math.hypot(a[2]-u,a[3]-v)<3.3))continue;n++;
   if(n%3)[-.09,0,.1].forEach((d,i)=>{const o=add(blade,dm(i%2?'#6fa653':'#7bb35c'),u+d,.1,v+(i-1)*.05,g);o.rotation.z=-d*3;});
   else [[0,0],[.2,.1],[-.12,.19]].forEach(([d,e])=>{add(new THREE.CylinderGeometry(.012,.012,.16,5),dm('#6fa653'),u+d,.06,v+e,g);add(new THREE.SphereGeometry(.06,8,6),dm(['#fbf7ef','#f2c14e','#f0a77f'][n/3%3|0]),u+d,.16,v+e,g);});}}
 /* round woven rug */
 {const w=canvas(1024,1024,q=>{const ring=(r,k)=>{q.fillStyle=k;q.beginPath();q.arc(512,512,r,0,7);q.fill();};[[512,'#d8b67c'],[455,'#3f918b'],[405,'#f3e6cb'],[372,'#d8b67c'],[215,'#f3e6cb'],[195,'#d8b67c']].forEach(a=>ring(...a));q.strokeStyle='#7a5530';q.lineWidth=3;for(let r=16;r<510;r+=17){q.globalAlpha=.2;q.beginPath();q.arc(512,512,r,0,7);q.stroke();}});
  const m=tex(w);m.anisotropy=4;add(new THREE.CylinderGeometry(3,3,.05,72),[std('#c9a468'),std('#ffffff',{map:m,roughness:1}),wood],.3,.025,.3,cosy).receiveShadow=true;}
 /* the beanbag is striped like the umbrella */
 solid(bean,std('#ffffff',{map:tex(canvas(512,64,(q,w,h)=>{for(let i=0;i<10;i++){q.fillStyle=i%2?'#fff6e2':'#e4572e';q.fillRect(i*w/10,0,w/10+1,h);}}))}));
 /* a surfboard stands in the grass, plants beside the piano and the door */
 {const f=new THREE.Shape();f.moveTo(0,0);f.bezierCurveTo(.42,.1,.46,1.5,.0,2.75);f.bezierCurveTo(-.46,1.5,-.42,.1,0,0);const b=group(-15.6,-.65,4.3,W),put=(k,z,m)=>{const o=add(new THREE.ExtrudeGeometry(f,{depth:.05,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2,curveSegments:20}),m,0,(1-k)*1.4,z,b);o.scale.set(k,k,1);};b.rotation.set(-.12,.45,-.1);put(1,0,std('#fff6e2',{roughness:.5}));put(.8,.018,std('#4fa9a2',{roughness:.5}));put(.56,.036,std('#fff6e2',{roughness:.5}));shady(b);}
 /* painted wooden signs */
 const plate=(txt,w,h,x,y,z,par)=>{const cw=Math.round(w*260),ch=Math.round(h*260),c=canvas(cw,ch,()=>{}),q=c.getContext('2d'),m=tex(c),draw=()=>{q.fillStyle='#fff6e2';q.fillRect(0,0,cw,ch);q.fillStyle='#c9431f';q.font=`700 ${Math.round(ch*.56)}px Gabarito,sans-serif`;q.textAlign='center';q.textBaseline='middle';q.fillText(txt,cw/2,ch*.54);m.needsUpdate=true;};draw();if(document.fonts)document.fonts.load('700 74px Gabarito').then(draw,()=>{});box(w+.14,h+.12,.08,dm('#a8643c'),x,y-h/2-.06,z-.05,par);const o=add(new THREE.PlaneGeometry(w,h),basic('#ffffff',{map:m}),x,y,z,par);o.userData.live=true;return o;};
 /* the sky switch: a round board with four kinds of weather and an arrow */
 {const g=parts.skyB=group(12,0,1.1);g.rotation.y=-.12;[[0,0,.62],[.42,.16,.2],[-.38,.2,.22],[.1,.42,.17]].forEach(([x,z,r])=>{const o=add(new THREE.SphereGeometry(r,14,10),dm(r>.5?'#d9c9a8':'#c9b48e'),x,0,z,g);o.scale.y=.34;});cy(.09,.12,1.3,dm('#8c5a3c'),0,.65,0,g);
  const b=group(0,1.72,.08,g);b.rotation.x=-.16;const rim=cy(1.02,1.02,.12,dm('#a8643c'),0,0,-.04,b);rim.rotation.x=Math.PI/2;
  const face=canvas(640,640,q=>{const C=320,cloud=(x,y,s,c)=>{q.fillStyle=c;[[0,0,34],[-34,10,25],[34,10,27],[0,16,26]].forEach(([a,d,r])=>{q.beginPath();q.arc(x+a*s,y+d*s,r*s,0,7);q.fill();});};
   ['#8fd0f2','#ff9d73','#b7cdd8','#27356b'].forEach((c,i)=>{q.fillStyle=c;q.beginPath();q.moveTo(C,C);q.arc(C,C,316,-Math.PI*.75+i*Math.PI/2,-Math.PI/4+i*Math.PI/2);q.fill();});q.strokeStyle='#fff6e2';q.lineWidth=12;[1,3].forEach(i=>{const a=i*Math.PI/4;q.beginPath();q.moveTo(C-Math.cos(a)*316,C-Math.sin(a)*316);q.lineTo(C+Math.cos(a)*316,C+Math.sin(a)*316);q.stroke();});
   /* sun */
   q.fillStyle='#ffd23f';q.strokeStyle='#ffd23f';q.lineWidth=11;q.lineCap='round';q.beginPath();q.arc(C,112,42,0,7);q.fill();for(let i=0;i<8;i++){const a=i*Math.PI/4;q.beginPath();q.moveTo(C+Math.cos(a)*56,112+Math.sin(a)*56);q.lineTo(C+Math.cos(a)*74,112+Math.sin(a)*74);q.stroke();}
   /* sunset */
   q.fillStyle='#ffe08a';q.beginPath();q.arc(526,C+14,56,Math.PI,0);q.fill();q.fillStyle='#b9527a';[14,36,58].forEach((y,i)=>q.fillRect(526-72+i*13,C+y,144-i*26,12));
   /* rain and rainbow */
   ['#e4572e','#f2c14e','#5da862','#4d86d6'].forEach((c,i)=>{q.strokeStyle=c;q.lineWidth=10;q.beginPath();q.arc(C+26,526,78-i*10,Math.PI*1.02,Math.PI*1.98);q.stroke();});cloud(C-22,506,1.05,'#ffffff');q.strokeStyle='#3f86c9';q.lineWidth=8;[-34,0,34].forEach(x=>{q.beginPath();q.moveTo(C-22+x,556);q.lineTo(C-30+x,582);q.stroke();});
   /* moon and stars */
   q.fillStyle='#fff2b8';q.beginPath();q.arc(112,C,48,0,7);q.fill();q.fillStyle='#27356b';q.beginPath();q.arc(132,C-14,42,0,7);q.fill();q.fillStyle='#fff2b8';[[170,264,7],[178,350,6],[64,238,6],[72,404,7]].forEach(([x,y,r])=>{q.beginPath();q.arc(x,y,r,0,7);q.fill();});});
  add(new THREE.CircleGeometry(.95,56),basic('#ffffff',{map:tex(face)}),0,0,.03,b).userData.live=true;const h=parts.hand=group(0,0,.07,b);box(.09,.4,.05,dm('#c9431f'),0,.04,0,h);const tip=add(new THREE.ConeGeometry(.13,.22,3),dm('#c9431f'),0,.52,0,h);tip.scale.z=.35;const hub=cy(.13,.13,.08,dm('#fffaf0'),0,0,.01,h);hub.rotation.x=Math.PI/2;live(h);plate('Sky switch',1.15,.27,0,1.2,.06,b);casts(g);
  const zone=add(new THREE.CylinderGeometry(1.1,1.1,3,12),new THREE.MeshBasicMaterial({visible:false}),0,1.4,0,g);zone.userData={live:true,raw:true,run:()=>nextSky(),spot:[(11.4+2.6)*Math.SQRT1_2,(2.6-11.4)*Math.SQRT1_2],on:()=>inRoom()&&!dark&&!room.ride};room.picks.push(zone);}
 /* what the other skies add: a low sun, a rainbow, rain, stars, a moon and lanterns */
 {const S=parts.sky={},raw=o=>{o.traverse(q=>{q.userData.live=q.userData.raw=true;});return o;},far=(k,o)=>basic(k,Object.assign({transparent:true,opacity:0,depthWrite:false,fog:false},o||{}));
  const halo=tex(canvas(256,256,q=>{const g=q.createRadialGradient(128,128,10,128,128,128);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(0,0,256,256);}));
  S.sun=raw(group(-46,3,-128));[[62,'#ffd9a0',halo],[15,'#fff0b8',null]].forEach(([r,k,m],i)=>{const o=add(i?new THREE.CircleGeometry(r/2,48):new THREE.PlaneGeometry(r,r),far(k,{map:m}),0,0,i*.2,S.sun);o.userData.k=i?1:.8;});S.sun.rotation.y=.33;raw(S.sun);
  S.moon=group(-34,34,-128);[[46,'#c9d8ff',halo,.5],[11,'#fff6d8',null,1]].forEach(([r,k,m,a],i)=>{const o=add(i?new THREE.CircleGeometry(r/2,48):new THREE.PlaneGeometry(r,r),far(k,{map:m}),0,0,i*.2,S.moon);o.userData.k=a;});S.moon.rotation.y=.25;raw(S.moon);
  {const P=[],C=[],I=[],n=64,k=['#ff6b5e','#ff9f4a','#ffe066','#7fd67a','#5ab8f0','#5f7de0','#a27be0'].map(c=>new THREE.Color(c));for(let j=0;j<=8;j++)for(let i=0;i<=n;i++){const a=i/n*Math.PI,r=19.6-j*.36,c=k[Math.max(0,Math.min(6,j-1))];P.push(Math.cos(a)*r,Math.sin(a)*r*.52,0);C.push(c.r,c.g,c.b,(j===0||j===8?0:1)*Math.min(1,Math.sin(a)*3.2+.12));if(j<8&&i<n){const q=j*(n+1)+i;I.push(q,q+1,q+n+1,q+1,q+n+2,q+n+1);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,4));g.setIndex(I);S.bow=raw(add(g,far('#ffffff',{vertexColors:true,side:THREE.DoubleSide}),0,SEA+.6,-5.5,W));S.bow.renderOrder=3;}
  {const n=420,v=new Float32Array(n*6),d=S.drops=[];for(let i=0;i<n;i++)d.push([(rnd()-.5)*52,rnd()*18,-26+rnd()*48,13+rnd()*5]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(v,3));S.rain=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false}));S.rain.frustumCulled=false;W.add(S.rain);}
  {const n=260,v=[];for(let i=0;i<n;i++){const a=rnd()*6.283,e=.05+rnd()*1.2,r=150;v.push(Math.cos(a)*Math.cos(e)*r,Math.sin(e)*r,Math.sin(a)*Math.cos(e)*r);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));S.stars=new THREE.Points(g,new THREE.PointsMaterial({color:'#fff8dc',size:2.6,sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false,fog:false}));S.stars.frustumCulled=false;W.add(S.stars);}
  {const n=34,g=new THREE.BufferGeometry();S.flyAt=[...Array(n)].map(()=>[(rnd()-.5)*22,.5+rnd()*1.6,-6+rnd()*16,rnd()*6]);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));S.flies=new THREE.Points(g,new THREE.PointsMaterial({color:'#fff08a',size:.17,map:halo,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));S.flies.frustumCulled=false;W.add(S.flies);}
  /* lanterns: some stand on the grass, some swim on the sea, some fly away */
  const warm=['#ffb347','#ff8a5c','#ffd36b'],pool=(r,x,y,z,par)=>{const o=add(new THREE.PlaneGeometry(r,r),basic('#ffb45a',{map:halo,transparent:true,opacity:.42,depthWrite:false,blending:THREE.AdditiveBlending}),x,y,z,par);o.rotation.x=-Math.PI/2;return o;};
  const paper=(k,s,par)=>{const o=sp(.24*s,basic(warm[k%3]),0,0,0,par,1,1.12,1);[-1,1].forEach(d=>cy(.11*s,.11*s,.05*s,dm('#8a5a3a'),0,d*.26*s,0,par));return o;};
  S.lamps=[[-3.4,4.4],[3.9,2.2],[-5.6,.2],[5.6,.2],[-2.4,-5],[2.4,-5],[-8.4,6.6],[11.6,7.2],[-1.2,9],[1.2,9]].map(([x,z],i)=>{const g=group(x,0,z);cy(.035,.045,1.15,dm('#8a5a3a'),0,.57,0,g);const l=group(0,1.38,0,g);paper(i,1,l);pool(3.4,0,.05,0,g);raw(g);join(l);raw(l);return g;});
  S.float=[...Array(16)].map((_,i)=>{const a=.18+i/15*2.78,g=group(Math.cos(a)*(22.5+(i%3)*1.7),SEA,Math.sin(a)*(18.4+(i%4)*1.1));box(.5,.07,.5,dm('#a8643c'),0,.02,0,g);const o=box(.34,.4,.34,basic(warm[i%3]),0,.1,0,g);pool(2.6,0,.09,0,g);raw(g);return g;});
  S.rise=[...Array(18)].map((_,i)=>{const g=group(0,0,0);const o=add(new THREE.CylinderGeometry(.34,.24,.62,12),basic(warm[i%3],{fog:false}),0,0,0,g);raw(g);g.userData.at=[-30+i*3.5+(i%2)*1.4,-22-(i*7%5)*3.4,i*1.37%1];return g;});}
 /* two surfboards on a rack beside the pier, and one that waits in the water */
 {const f=new THREE.Shape();f.moveTo(0,0);f.bezierCurveTo(.42,.1,.46,1.5,0,2.75);f.bezierCurveTo(-.46,1.5,-.42,.1,0,0);const plank=(c1,c2,par)=>[[1,0,c1],[.8,.018,c2],[.56,.036,c1]].forEach(([k,z,c])=>{const o=add(new THREE.ExtrudeGeometry(f,{depth:.05,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2,curveSegments:20}),dm(c),0,(1-k)*1.4,z,par);o.scale.set(k,k,1);});
  const g=parts.rack=group(2.55,-.04,12.2);[-.95,.95].forEach(x=>box(.09,1.15,.09,dm('#8c5a3c'),x,0,0,g));box(2.1,.09,.09,dm('#8c5a3c'),0,.95,0,g);[['#fff6e2','#e4572e',-.42,.07],['#f2c14e','#fff6e2',.42,-.06]].forEach(([a,b,x,r])=>{const p=group(x,0,-.28,g);p.rotation.set(.1,0,r);p.scale.setScalar(.78);plank(a,b,p);});plate('Surfing',1.3,.36,0,.62,.09,g);casts(g);
  const b=parts.board=group(3.1,SEA+.08,17.4),i=group(0,0,-1.375,b);i.rotation.set(-Math.PI/2,0,Math.PI);plank('#fff6e2','#4fa9a2',i);const fin=add(new THREE.ConeGeometry(.12,.26,4),dm('#26364a'),0,-.12,-1.1,b);fin.rotation.x=Math.PI;fin.scale.x=.25;casts(b);live(b);
  const zone=add(new THREE.BoxGeometry(2.4,2.6,1),new THREE.MeshBasicMaterial({visible:false}),2.55,1.1,12.2,W);zone.userData={live:true,raw:true,run:()=>rideWave(),spot:[(1.5+10.6)*Math.SQRT1_2,(10.6-1.5)*Math.SQRT1_2],on:()=>inRoom()&&!dark&&!calm&&!room.ride};room.picks.push(zone);
  /* the wave: a long roll of water. It breaks behind the surfer and is still open in front */
  const N=46,open=[[-3,0],[-1.4,.05],[-.2,.26],[.8,.8],[1.6,1.45],[2.4,2.1],[2.9,2.55],[3.1,2.8],[3.3,2.95],[3.4,3],[3.5,3.02],[3.7,3],[4.3,2.7],[5.4,1.8],[7.2,.7],[9.8,0]],curl=[[-3,0],[-1.4,.05],[-.2,.24],[.9,.74],[1.9,1.4],[2.7,2.15],[2.95,2.9],[2.5,3.3],[1.75,3.28],[1.15,2.75],[1.7,3.45],[2.7,3.62],[4,3.1],[5.4,1.9],[7.2,.7],[9.8,0]],M=open.length,I=[];for(let a=0;a<N;a++)for(let j=0;j<M-1;j++){const k=a*M+j;I.push(k,k+1,k+M,k+1,k+M+1,k+M);}
  const t=new THREE.BufferGeometry();t.setAttribute('position',new THREE.BufferAttribute(new Float32Array((N+1)*M*3),3));t.setAttribute('color',new THREE.BufferAttribute(new Float32Array((N+1)*M*3),3));t.setIndex(I);const w=add(t,basic('#ffffff',{vertexColors:true,side:THREE.DoubleSide}),0,SEA,0,W);w.frustumCulled=false;w.visible=false;w.userData={live:true,raw:true};
  const spray=new THREE.InstancedMesh(new THREE.SphereGeometry(.1,8,6),basic('#ffffff'),90);spray.frustumCulled=false;spray.visible=false;spray.userData={live:true,raw:true};W.add(spray);parts.wave={N,M,open,curl,t,w,spray,bits:[...Array(90)].map(()=>({t:9})),next:0,tone:['#6fb6cd','#5fb0c8','#43a5bd','#3aa3b8','#46b3c0','#69c9cb','#98dfda','#d6f5ef','#ffffff','#ffffff','#ffffff','#f2fbfb','#9fd3dd','#63abc7','#5ba3c3','#5a9fc0'].map(c=>new THREE.Color(c))};}
 const pot=(x,z,s,c)=>{const g=group(x,0,z,garden);g.scale.setScalar(s);add(new THREE.CylinderGeometry(.34,.25,.55,14),dm(c),0,.275,0,g);add(new THREE.CylinderGeometry(.37,.37,.09,14),dm(c),0,.56,0,g);for(let i=0;i<9;i++){const a=i*2.4,o=add(frond,dm(i%2?'#5da862':'#4b9457',{side:THREE.DoubleSide}),0,.6+i*.06,0,g);o.rotation.set(-.75-(i%3)*.12,a,0,'YXZ');o.scale.set(.6,.6,.42);}casts(g);};
 pot(2.65,-9.4,.95,'#c99a63');pot(-2.65,-9.3,.8,'#e4572e');
 /* three friends sit around the blanket. They take some food, bite, chew, drink and chat */
 const ball=(r,m,x,y,z,par)=>add(new THREE.SphereGeometry(r,20,14),m,x,y,z,par),ink2=std('#26303d',{roughness:.4});
 const print=(w,h,f)=>std('#ffffff',{map:tex(canvas(w,h,f))}),trunk=[[.2,.06],[.255,.14],[.255,.22],[.245,.3],[.235,.38],[.225,.46],[.215,.54],[.205,.62],[.165,.69],[.08,.745]];
 const tint=(hex,k)=>'#'+new THREE.Color(hex).multiplyScalar(k).getHexString(),white=std('#ffffff',{roughness:.3});
 /* one person: the head can turn, the eyes blink and the arms have a soft elbow. 'who' picks the hair and the clothes */
 const person=(par,x,z,turn,k,who,skin,hair)=>{const g=group(x,0,z,par),sk=std(skin),ha=std(hair),body=group(0,0,0,g),head=group(0,.98,0,g),me={g,body,head,skin};g.rotation.y=turn;g.scale.setScalar(k);
  /* face: everything lies on the round head */
  const on=(a,b,e)=>new THREE.Vector3(a,b,Math.sqrt(.09-a*a-(b-.08)*(b-.08))+(e||0)),flat=(o,a,b)=>{o.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),new THREE.Vector3(a,b-.08,on(a,b).z).normalize());return o;};
  sp(.3,sk,0,.08,0,head);[-1,1].forEach(d=>{sp(.06,sk,d*.295,.05,-.01,head,.6,1,1);const c=on(d*.17,-.03);flat(sp(.05,std('#f0957c'),c.x,c.y,c.z-.004,head,1,.72,.2),d*.17,-.03);limb([on(d*.07,.163,.004),on(d*.11,.166,.004),on(d*.15,.146,.004)],.0085,ha,head);});
  sp(.022,std(tint(skin,.93)),0,.012,.297,head,1.1,.8,.8);limb([on(-.062,-.04,.003),on(-.035,-.062,.003),on(0,-.07,.003),on(.035,-.062,.003),on(.062,-.04,.003)],.0105,ink2,head);
  const eyes=me.eyes=group(0,.06,0,head);[-1,1].forEach(d=>{const e=on(d*.108,.06);sp(.036,ink2,e.x,0,e.z-.006,eyes,1,1.3,.6);sp(.0115,white,e.x+.013,.019,e.z+.014,eyes);});live(eyes);
  /* hair */
  const cap=(tilt,r)=>{const o=add(new THREE.SphereGeometry(r||.335,30,18,0,Math.PI*2,0,Math.PI*.5),ha,0,.115,-.045,head);o.rotation.x=tilt;},locks=l=>l.forEach(([a,b,e,q,w,h,f])=>{const o=sp(q,ha,a,b,e,head,.72,h,.55);o.rotation.set(f===undefined?-.5:f,0,w);});
  if(who==='boy'){cap(-.42);locks([[.2,.235,.17,.1,-.95,1.5],[.1,.29,.22,.11,-.8,1.5],[-.03,.305,.235,.11,-.55,1.45],[-.15,.28,.2,.105,-.1,1.35],[-.24,.21,.11,.09,.4,1.4],[-.06,.43,-.02,.1,.5,1.1,-1],[.07,.435,-.06,.1,-.4,1.15,-1.2],[.01,.42,-.16,.09,.1,1.2,-1.7]]);}
  if(who==='hat'){cap(-.42);locks([[-.17,.215,.2,.09,.75,1.45],[-.06,.235,.25,.09,.35,1.35],[.06,.235,.25,.09,-.35,1.35],[.17,.215,.2,.09,-.75,1.45]]);sp(.3,ha,0,-.08,-.15,head,1.04,1.32,.58);[-1,1].forEach(d=>{sp(.13,ha,d*.275,-.1,.03,head,.5,1.95,.72);sp(.07,ha,d*.25,-.3,.05,head,.6,1.3,.7);});
   const h=grp(0,.265,-.05,head),st=std('#eccb85');h.rotation.x=-.3;const o=turned([[.25,.03],[.36,.015],[.48,.0],[.55,.02],[.553,.034],[.48,.022],[.36,.036],[.27,.05]],st,0,0,0,h);o.material.side=THREE.DoubleSide;turned([[.29,.02],[.293,.09],[.275,.17],[.21,.235],[.1,.262],[0,.268]],st,0,0,0,h);turned([[.294,.03],[.3,.04],[.297,.1],[.288,.105]],std('#e4572e'),0,0,0,h);[.4,.47].forEach(a=>{const q=ring(a,.006,std('#d3ab62'),0,.03,0,h);q.rotation.x=Math.PI/2;});[-1,1].forEach(d=>{const b=sp(.055,std('#e4572e'),.29+.0*d,.07+d*.045,.06,h,.5,.9,1);b.rotation.x=d*.5;});}
  if(who==='buns'){cap(-.4);locks([[-.2,.22,.17,.09,.95,1.5],[-.1,.27,.23,.095,.95,1.5],[.1,.27,.23,.095,-.95,1.5],[.2,.22,.17,.09,-.95,1.5],[-.27,.1,.09,.06,.1,1.7,0],[.27,.1,.09,.06,-.1,1.7,0]]);[-1,1].forEach(d=>{sp(.13,ha,d*.24,.385,-.06,head);const q=ring(.085,.022,std('#e4572e'),d*.195,.31,-.05,head);q.rotation.set(Math.PI/2,d*.62,0);[-1,1].forEach(e=>{const b=sp(.045,std('#e4572e'),d*.17+e*.04,.335,.055,head,1,.75,.5);b.rotation.z=e*.5;});});}
  if(who==='tails'){cap(-.42);locks([[-.19,.225,.18,.09,.6,1.4],[-.1,.26,.235,.095,.25,1.4],[0,.27,.255,.095,0,1.35],[.1,.26,.235,.095,-.25,1.4],[.19,.225,.18,.09,-.6,1.4]]);me.tails=[-1,1].map(d=>{const q=group(d*.29,.2,-.08,head);q.rotation.z=d*.42;ring(.05,.022,std('#e4572e'),0,-.02,0,q).rotation.x=Math.PI/2;sp(.085,ha,0,-.1,0,q,.9,1.1,.9);sp(.075,ha,0,-.21,0,q,.85,1.25,.85);sp(.045,ha,0,-.31,0,q,.75,1.4,.75);shady(q);return live(q);});}
  /* clothes */
  const stripes=(a,b,l)=>print(32,256,(q,w,h)=>{q.fillStyle=a;q.fillRect(0,0,w,h);q.fillStyle=b;l.forEach(y=>q.fillRect(0,y,w,17));}),dots=(a,b,n)=>print(512,256,(q,w,h)=>{q.fillStyle=a;q.fillRect(0,0,w,h);q.fillStyle=b;for(let j=0;j<n;j++)for(let i=0;i<14;i++){q.beginPath();q.ellipse((i+(j%2?.5:0)+.25)*w/14,(j+.5)*h/n,6.5,8,0,0,7);q.fill();}});
  const wear={boy:['#e4572e',stripes('#e4572e','#fff6e2',[70,112])],hat:['#4fa9a2',dots('#4fa9a2','#fff6e2',6)],tails:['#4fa9a2',stripes('#fff6e2','#4fa9a2',[34,72,110,148,186])],buns:['#fffaf0',print(512,256,(q,w,h)=>{q.fillStyle='#fffaf0';q.fillRect(0,0,w,h);q.fillStyle='#f2b63c';q.fillRect(0,150,w,h);q.beginPath();q.roundRect(w*.375,84,w*.25,90,12);q.fill();[.395,.575].forEach(a=>q.fillRect(w*a,0,w*.03,100));[.02,.95].forEach(a=>q.fillRect(w*a,0,w*.03,160));q.strokeStyle='#cf9225';q.lineWidth=3;q.strokeRect(w*.445,108,w*.11,34);q.fillStyle='#8a5630';[.41,.59].forEach(a=>{q.beginPath();q.ellipse(w*a,98,7,8,0,0,7);q.fill();});})]}[who],top=std(wear[0]);
  turned(trunk,wear[1],0,0,0,body).scale.z=.84;cy(.07,.085,.12,sk,0,.76,0,body);{const q=ring(.092,.02,std(who==='hat'?'#fffaf0':tint(wear[0],.9)),0,.735,.004,body);q.rotation.x=Math.PI/2-.12;q.scale.z=.8;}
  if(who==='hat')[-1,1].forEach(d=>{const o=sp(.085,std('#fffaf0'),d*.062,.71,.115,body,1,.62,.3);o.rotation.set(-.7,d*.3,d*-.25);});
  /* legs and shoes */
  const shoe=(m,sole,a,b,e,rx,ry,q)=>{const f=grp(a,b,e,q);f.rotation.set(rx,ry,0,'YXZ');sp(.088,std(m),0,.012,.045,f,.95,.78,1.42);cy(.085,.085,.032,std(sole),0,-.042,.045,f).scale.z=1.5;sp(.064,std('#fffaf0'),0,.05,-.005,f,1,.9,1);[0,1].forEach(i=>box(.07,.012,.014,std('#fffaf0'),0,.066-i*.012,.075+i*.035,f));return f;};
  if(who==='boy'){const w=std('#3f6289');sp(.25,w,0,.13,.01,body,1,.48,.88);[-1,1].forEach(d=>{const e=d>0?.1:0;limb([[d*.1,.14,.02],[d*.24,.15,.15],[d*.33,.15,.25]],.108,w,body);sp(.112,std('#5b80a8'),d*.335,.15,.255,body,1,1,.95);limb([[d*.33,.145,.25],[d*.33,.125,.36],[d*.18,.1,.42+e],[-d*.02,.085,.42+e]],.058,sk,body);shoe('#4fa9a2','#fff6e2',-d*.05,.085,.42+e,0,-d*1.25,body);});}
  if(who==='hat'){const m=dots('#4fa9a2','#fff6e2',4),o=turned([[.0,.012],[.4,.012],[.455,.03],[.45,.06],[.4,.14],[.32,.22],[.25,.29],[.22,.34]],m,0,0,.05,body);const q=ring(.448,.016,std('#fffaf0'),0,.036,.05,body);q.rotation.x=Math.PI/2;turned([[.232,.325],[.238,.345],[.236,.375],[.228,.39]],std('#fffaf0'),0,0,0,body).scale.z=.86;[-1,1].forEach(d=>shoe('#e4572e','#fff6e2',d*.105,.07,.45,-.25,d*.18,body));}
  if(who==='buns'){const w=std('#f2b63c');sp(.25,w,0,.13,.01,body,1,.48,.88);[-1,1].forEach(d=>{limb([[d*.1,.14,.03],[d*.12,.15,.2],[d*.14,.12,.38]],.092,w,body);sp(.094,std('#d99c2c'),d*.14,.119,.385,body,1,1,.4);limb([[d*.14,.12,.38],[d*.15,.1,.5]],.055,sk,body);shoe('#4fa9a2','#fff6e2',d*.15,.095,.53,-1.2,d*.2,body);});}
  /* on the swing the knees bend, so the lower legs can move */
  if(who==='tails'){const w=std('#f2b63c');sp(.25,w,0,.14,.01,body,1,.5,.88);me.shins=[-1,1].map(d=>{limb([[d*.1,.14,.02],[d*.115,.15,.18],[d*.12,.14,.3]],.1,w,body);sp(.102,std('#d99c2c'),d*.12,.14,.3,body,1,1,.4);limb([[d*.12,.14,.28],[d*.12,.135,.37]],.058,sk,body);const q=group(d*.12,.135,.37,body);sp(.062,sk,0,0,0,q);limb([[0,0,0],[0,-.14,.012],[0,-.27,0]],.054,sk,q);cy(.06,.058,.07,std('#fffaf0'),0,-.24,0,q);shoe('#e4572e','#fff6e2',0,-.315,.005,0,0,q);shady(q);return live(q);});}
  /* arms, slightly bent at the elbow */
  const arm=d=>{const q=group(d*.21,.68,0,g),bend=new THREE.QuadraticBezierCurve3(new THREE.Vector3(),new THREE.Vector3(d*.12,-.21,-.08),new THREE.Vector3(0,-.42,0)),part=e=>[0,.33,.66,1].map(i=>bend.getPoint(i*e));limb(part(1),.052,sk,q);sp(.068,sk,0,-.435,0,q,.9,1.08,.82);sp(.027,sk,-d*.05,-.415,.03,q,.8,1.3,.8);
   limb(part(.42),.083,top,q);sp(.09,top,0,0,0,q);const e=sp(.0835,std(tint(wear[0],.9)),0,0,0,q,1,.32,1);e.position.copy(bend.getPoint(.42));e.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),bend.getTangent(.42).normalize());return q;};me.L=arm(-1);me.R=arm(1);return me;};
 const done=q=>{[q.body,q.head,q.L,q.R].forEach(o=>{shady(o);live(o);});return q;},blink=(q,t,i)=>{const s=(t+i*1.7)%(3.6+i*.7);q.eyes.scale.y=s<.16?Math.max(.1,Math.abs(s-.08)/.08):1;};
 /* food in pieces, so every bite takes one away. What is left at the end, like the melon skin, goes back */
 const eat={bread:std('#eec98d'),crust:std('#c98a4b'),leaf:std('#6fb35c'),ham:std('#f0907f'),melon:std('#e8584f'),skin:std('#4f9a58'),cookie:std('#cf9550'),choc:std('#5a3524'),berry:std('#dd3b3f'),cup:std('#fffaf0'),juice:std('#f5a63c'),cream:std('#fff6e2')};
 const slab=(w,h,a,b,z,d,m,par)=>{const x=q=>w/2*(1-q)+.008,f=new THREE.Shape();f.moveTo(-x(a),h*a);f.lineTo(x(a),h*a);f.lineTo(x(b),h*b);f.lineTo(-x(b),h*b);return add(new THREE.ExtrudeGeometry(f,{depth:d,bevelEnabled:false}),m,0,0,z,par);};
 const food={
  sandwich(par){const g=group(0,0,0,par);return {g,bits:[[.62,1],[.3,.62],[0,.3]].map(([a,b])=>{const q=group(0,0,0,g);slab(.24,.2,a,b,-.05,.032,eat.bread,q);slab(.25,.2,a,b,-.018,.014,eat.leaf,q);slab(.24,.2,a,b,-.004,.018,eat.ham,q);slab(.24,.2,a,b,.014,.032,eat.bread,q);return q;})};},
  melon(par){const g=group(0,0,0,par);slab(.25,1,0,.03,-.025,.05,eat.skin,g);return {g,bits:[[.64,1],[.34,.64],[.03,.34]].map(([a,b])=>{const q=group(0,.025,0,g);slab(.24,.2,a,b,-.022,.044,eat.melon,q);[-1,1].forEach(d=>add(new THREE.SphereGeometry(.007,6,5),eat.choc,d*.035*(1-a),.2*(a+b)/2,.024,q));return q;})};},
  cookie(par){const g=group(0,0,0,par);return {g,bits:[0,1,2].map(i=>{const q=group(0,.09,0,g),a=i*Math.PI*2/3+2.1,o=add(new THREE.CylinderGeometry(.095,.095,.032,12,1,false,a,Math.PI*2/3),eat.cookie,0,0,0,q);o.rotation.x=Math.PI/2;[.35,.7].forEach(k=>add(new THREE.SphereGeometry(.013,8,6),eat.choc,Math.sin(a+k*2)*(.03+k*.05),-Math.cos(a+k*2)*(.03+k*.05),.017,q));return q;})};},
  berry(par){const g=group(0,0,0,par),l=add(new THREE.ConeGeometry(.055,.03,6),eat.leaf,0,.03,0,g);l.rotation.x=Math.PI;return {g,bits:[[0,.5],[.5,.5]].map(([a,b])=>{const q=group(0,.085,0,g);add(new THREE.SphereGeometry(.06,16,10,0,Math.PI*2,a*Math.PI,b*Math.PI),eat.berry,0,0,0,q).scale.y=1.25;return q;})};},
  cup(par){const g=group(0,0,0,par);add(new THREE.CylinderGeometry(.062,.048,.15,16),eat.cup,0,.06,0,g);add(new THREE.CylinderGeometry(.053,.053,.006,16),eat.juice,0,.134,0,g);const w=add(new THREE.CylinderGeometry(.008,.008,.12,6),eat.berry,.025,.17,0,g);w.rotation.z=-.25;return {g,bits:[],drink:true};}};
 const friends=par=>{
  const a=person(par,-1.75,.1,Math.PI/2-.25,1.2,'boy','#e8b48c','#2b2422'),b=person(par,.35,-1.6,.0,1.2,'hat','#f1c6a0','#5a3726'),d=person(par,1.9,.15,-Math.PI/2+.3,.98,'buns','#d19a70','#2a2120');
  [a,b,d].forEach(done);
  const down=new THREE.Vector3(0,-1,0),v=new THREE.Vector3(),q0=new THREE.Quaternion(),q1=new THREE.Quaternion(),xx=new THREE.Vector3(1,0,0);
  /* where a hand can be: on the lap, over the blanket, holding food, at the mouth */
  const at={lap:[.17,.38,.36],take:[.1,.3,.46],hold:[.12,.6,.44],mouth:[.035,.835,.375],talk:[.36,.66,.4],wave:[.42,1.1,.12]},ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
  const point=(arm,side,from,to,k,fwd)=>{const e=ease(k);arm.position.z=fwd||0;v.set(...from.map((n,i)=>n+(to[i]-n)*e));v.x=side*(v.x-.21);v.y-=.68;arm.quaternion.setFromUnitVectors(down,v.normalize());};
  const plan=(q,list,shift,skin,cups)=>{q.shift=shift;q.menu=list.map(n=>{const f=food[n](q.R);f.g.position.set(0,-.45,0);shady(f.g);live(f.g,true);const n2=f.drink?2:f.bits.length;return Object.assign(f,{bites:n2,long:1.7+n2*3.3+1,home:f.drink?cups:null});});q.chat=4.5;q.all=q.menu.reduce((s,f)=>s+f.long+q.chat,0);
   q.lips=ball(.042,std('#8e3b36'),0,-.052,.262,q.head);q.puff=[-1,1].map(d=>ball(.07,std(skin),d*.125,-.065,.185,q.head));[q.lips,...q.puff].forEach(o=>{o.userData.live=true;});return q;};
  const cup=(x,z)=>{const f=food.cup(par);f.g.position.set(x,.03,z);f.g.scale.setScalar(1.15);shady(f.g);live(f.g,true);return f.g;};
  /* a place for the visitor at the back right corner, with food to hold. The friends look over and wave */
  guest.food=['sandwich','cup','cookie','melon','berry'].map(n=>{const f=food[n](garden);shady(f.g);live(f.g,true);f.g.visible=false;f.bites=f.drink?2:f.bits.length;f.long=1.7+f.bites*3.3+.8;return f;});
  [a,b,d].forEach((q,i)=>{const [x,z,r]=[[-1.75,.1,Math.PI/2-.25],[.35,-1.6,0],[1.9,.15,-Math.PI/2+.3]][i],k=Math.atan2(1.4-x,-1.65-z)-r;q.gaze=Math.max(-.95,Math.min(.95,Math.atan2(Math.sin(k),Math.cos(k))));});
  plan(a,['sandwich','cup','berry'],3,'#e8b48c',cup(-.52,.82));plan(b,['melon','cookie','cup'],11.5,'#f1c6a0',cup(-.02,-.72));plan(d,['cookie','berry','melon'],0,'#c98f66');
  lawnTicks.push(t=>{[a,b,d].forEach((q,i)=>{let s=(t+q.shift)%q.all,n=0;while(s>q.menu[n].long+q.chat){s-=q.menu[n].long+q.chat;n++;}const f=q.menu[n],end=f.long-1,talk=s>f.long?Math.sin(Math.min(1,(s-f.long)/q.chat)*Math.PI):0;
   /* bite: 0 to .6 up to the mouth, a short stop, down again, then chewing */
   let from=at.lap,to=at.lap,k=1,lean=0,open=0,chew=0,tip=0,bitten=0,look=Math.sin(t*.55+i*2)*.32,nod=0;
   if(s<.9){to=at.take;k=s/.9;lean=ease(k);}else if(s<1.7){from=at.take;to=at.hold;k=(s-.9)/.8;lean=1-ease(k);}
   else if(s<end){const u=(s-1.7)%3.3,j=Math.floor((s-1.7)/3.3),stop=f.drink?1.7:1.05;bitten=j+(u>.8?1:0);from=at.hold;to=at.mouth;k=u<stop?u/.6:1-(u-stop)/.7;const e=ease(k);look*=1-e;nod=e*.1;if(f.drink){tip=ease((u-.5)/.4)*(1-ease((u-1.4)/.4));nod=-tip*.24;}else{open=ease((u-.25)/.3)*(1-ease((u-.72)/.14));chew=ease((u-.85)/.2)*(1-ease((u-3)/.3));}}
   else if(s<f.long){bitten=9;from=at.hold;to=at.take;k=(s-end)/.8;lean=ease(k);}
   else{const w=(s-f.long)/q.chat;from=at.lap;to=i===2&&n===0?at.wave:at.talk;k=Math.min(w-.16,1-w)*7;if(s-f.long<.7){from=at.take;to=at.lap;k=(s-f.long)/.6;lean=1-ease(k);}look=[.3,-.45,-.3][i]*talk+look*(1-talk);nod=Math.sin(t*3.1+i)*.05*talk;open=talk*Math.max(0,Math.sin(t*8.5+i)*Math.sin(t*3.3))*.6;}
   point(q.R,1,from,to,k,lean*.13);if(to===at.wave)q.R.rotateZ(Math.sin(t*9)*.28*ease(k));
   /* the other hand rests, helps to talk, or waves at a new guest */
   const hi=guest.on?ease((guest.t-.3-i*.25)*3)*(1-ease((guest.t-2.8-i*.2)*2)):0;look=look*(1-hi)+q.gaze*hi;if(guest.on&&!hi&&talk)look=look*(1-talk*.8)+q.gaze*talk*.8;
   if(hi>.01){point(q.L,-1,at.lap,at.wave,hi);q.L.rotateZ(Math.sin(t*10+i)*.3*hi);}else point(q.L,-1,at.lap,at.talk,to===at.talk?ease(k)*(.45+Math.sin(t*2.6+i)*.3):0,lean*.05);
   const held=s>.85&&s<f.long-.12;q.menu.forEach(m=>{m.g.visible=m===f&&held&&(m.drink||bitten<m.bites||m.g.children.length>m.bits.length);if(m.home)m.home.visible=!(m===f&&held);if(m===f)m.bits.forEach((o,j)=>{o.visible=j>=bitten;});});
   /* food stays upright in the hand, and the cup tips towards the mouth */
   if(held)f.g.quaternion.copy(q0.copy(q.R.quaternion).conjugate()).multiply(q1.setFromAxisAngle(xx,-tip*.8));
   blink(q,t,i);const jaw=Math.sin(t*10.5+i);q.head.rotation.set(nod+lean*.32+chew*(.03+jaw*.022),look,chew*Math.sin(t*5.2)*.025);q.head.position.set(0,.98+Math.sin(t*2+i*2)*.012,lean*.1);
   const o=Math.max(open,chew*(.16+Math.max(0,jaw)*.24));q.lips.visible=o>.05;q.lips.scale.set(.8+open*.2,Math.max(.05,o),.5);q.puff.forEach((m,j)=>{const e=chew*(.55+(j?1:-1)*Math.sin(t*2.2+i)*.45);m.visible=e>.05;m.scale.setScalar(.6+e*.5+jaw*chew*.05);});
   q.body.scale.y=1+Math.sin(t*2+i*2)*.012;q.body.rotation.x=lean*.05;});});};
 /* a small fishing deck on the left side of the pier */
 {const g=group(0,0,0);for(let i=0;i<5;i++)box(.36,.1,1.55,dm(i%2?'#bb8a54':'#c99a63'),-2.58+i*.385,-.12,16.9,g);[16.25,17.55].forEach(z=>{box(1.95,.12,.12,dm('#a8764a'),-1.75,-.24,z,g);add(new THREE.CylinderGeometry(.09,.1,2.5,9),dm('#8c5a3c'),-2.68,-.95,z,g);add(new THREE.SphereGeometry(.12,12,8),dm('#fffaf0'),-2.68,.33,z,g);});
  plate('Fishing',1.05,.3,-1.72,-.42,17.74,g);const b=group(-1.2,-.02,16.42,g);add(new THREE.CylinderGeometry(.21,.16,.34,18,1,true),dm('#4fa9a2',{side:THREE.DoubleSide}),0,.17,0,b);cy(.19,.19,.02,dm('#a9dcdc'),0,.26,0,b);const h=ring(.2,.012,dm('#fffaf0'),0,.34,0,b,Math.PI);h.rotation.x=-.5;casts(g);
  /* the rod, its line and the float */
  const F=parts.fish={at:-1},r=F.rod=group(-2.55,-.02,16.42);cy(.012,.03,2.3,dm('#8c5a3c'),0,1.15,0,r);cy(.04,.04,.34,dm('#26364a'),0,.12,0,r);const w=cy(.075,.075,.07,dm('#e4572e'),0,.36,.06,r);w.rotation.x=Math.PI/2;casts(r);live(r);
  const t=new THREE.BufferGeometry();t.setAttribute('position',new THREE.BufferAttribute(new Float32Array(16*3),3));F.line=new THREE.Line(t,new THREE.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:.85}));F.line.frustumCulled=false;F.line.visible=false;W.add(F.line);
  const f=F.float=group(-6,SEA,17.3);sp(.13,dm('#e4572e'),0,.05,0,f);sp(.128,dm('#fffaf0'),0,0,0,f);cy(.02,.02,.2,dm('#e4572e'),0,.22,0,f);live(f);f.visible=false;
  F.rings=[0,1].map(()=>{const m=basic('#ffffff',{transparent:true,opacity:0,depthWrite:false}),o=add(new THREE.RingGeometry(.2,.26,28),m,-6,SEA+.07,17.3,W);o.rotation.x=-Math.PI/2;o.userData={live:true,raw:true};o.visible=false;return o;});
  const mark=F.mark=add(new THREE.PlaneGeometry(.62,1.1),basic('#ffffff',{transparent:true,depthWrite:false,map:tex(canvas(128,228,q=>{q.font='700 210px Gabarito,Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';q.lineJoin='round';q.lineWidth=26;q.strokeStyle='#ffffff';q.strokeText('!',64,120);q.fillStyle='#e4331f';q.fillText('!',64,120);}))}),-6,.2,17.3,W);mark.rotation.x=-.6;mark.userData={live:true,raw:true};mark.visible=false;
  /* what can bite. Every catch hangs from its mouth, the head is up */
  const fin=(m,x,y,z,s,rz,p)=>{const o=add(new THREE.ConeGeometry(.16,.3,3),m,x,y,z,p);o.scale.set(s,s,s*.25);o.rotation.z=rz;return o;},eye=(x,y,z,p)=>{sp(.042,dm('#ffffff'),x,y,z,p);sp(.024,dm('#26364a'),x,y,z+.03,p);};
  const swim=(c,d,l,s)=>{const p=group(0,0,0),m=dm(c),n=dm(d);sp(.2,m,0,-.3,0,p,.82,1.7*l,.5);sp(.17,dm(l>1.1?'#fff1e2':'#fffaf0'),.05,-.32,0,p,.7,1.5*l,.5);fin(n,0,-.3-.42*l,0,1.15,0,p);fin(n,-.17,-.28,0,.8,1.9,p);[-1,1].forEach(e=>{fin(n,.02,-.32,e*.1,.5,-2.2,p);eye(.02,-.13,e*.08,p);});p.scale.setScalar(s);return p;};
  const list=[swim('#f2c14e','#e4572e',.85,.85),swim('#4d86d6','#2c5aa8',1,1),swim('#e4572e','#b8431f',1.2,1.35)];
  {const p=group(0,0,0);sp(.3,dm('#f7dc9c'),0,-.3,0,p);sp(.27,dm('#fffaf0'),0,-.34,.05,p);for(let i=0;i<26;i++){const y=1-2*(i+.5)/26,r=Math.sqrt(1-y*y),a=i*2.4,o=add(new THREE.ConeGeometry(.026,.13,6),dm('#c99a4a'),Math.cos(a)*r*.34,-.3+y*.34,Math.sin(a)*r*.34,p);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r));}[-1,1].forEach(d=>eye(d*.13,-.2,.25,p));const m=ring(.045,.016,dm('#e58c7a'),0,-.32,.31,p);list.push(p);}
  {const p=group(0,0,0),m=dm('#e4572e');sp(.24,m,0,-.28,0,p,1.2,.8,.8);[-1,1].forEach(d=>{[0,1,2].forEach(i=>limb([[d*.22,-.3-i*.03,0],[d*(.38+i*.02),-.3-i*.07,.02],[d*(.42-i*.02),-.46-i*.05,.02]],.025,m,p));limb([[d*.2,-.2,.1],[d*.34,-.08,.14],[d*.26,.04,.14]],.032,m,p);const c=sp(.09,m,d*.23,.08,.14,p,1,1.1,.6);cy(.014,.014,.12,m,d*.08,-.06,.12,p);eye(d*.08,.01,.12,p);});list.push(p);}
  {const p=group(0,0,0),m=dm('#7a5136'),n=dm('#5a3a26');cy(.15,.16,.42,m,0,-.24,0,p);const c=cy(.17,.17,.06,n,0,-.05,0,p);sp(.17,m,.12,-.46,0,p,1.5,.75,.95);box(.52,.06,.32,n,.09,-.62,0,p);[0,1,2].forEach(i=>box(.02,.025,.16,dm('#f2c14e'),.155,-.18-i*.09,0,p));list.push(p);}
  {const p=group(0,0,0),m=dm('#8fd0b8',{transparent:true,opacity:.62});cy(.14,.14,.42,m,0,-.42,0,p);sp(.14,m,0,-.21,0,p,1,.7,1);cy(.05,.06,.18,m,0,-.08,0,p);cy(.05,.045,.09,dm('#a8764a'),0,.03,0,p);const o=cy(.07,.07,.3,dm('#fff6e2'),0,-.43,0,p);cy(.074,.074,.05,dm('#e4572e'),0,-.43,0,p);list.push(p);}
  {const p=swim('#ffcf33','#ffa21f',1.05,1.15);for(let i=0;i<5;i++){const o=add(new THREE.OctahedronGeometry(.05),basic('#fff6b8'),Math.cos(i*1.26)*.42,-.3+Math.sin(i*1.26)*.46,.08,p);o.scale.x=.6;}list.push(p);}
  F.list=list;list.forEach(p=>{casts(p);live(p);p.visible=false;});
  const zone=add(new THREE.BoxGeometry(1.9,1.2,1.7),new THREE.MeshBasicMaterial({visible:false}),-1.95,.4,16.9,W);zone.userData={live:true,raw:true,run:()=>goFish(),spot:[(-1.6+16.7)*Math.SQRT1_2,(16.7+1.6)*Math.SQRT1_2],on:()=>inRoom()&&!dark&&!room.ride};room.picks.push(zone);}
 /* the campfire between the road and the swings, with a friend who already waits there */
 {const g=group(3.7,0,7.7),C=parts.camp={g};for(let i=0;i<11;i++){const a=i/11*6.283,o=add(new THREE.SphereGeometry(.15,12,9),dm(i%3?'#b9ad98':'#9c917f'),Math.cos(a)*.58,.05,Math.sin(a)*.58,g);o.scale.set(1.1,.75,.9);o.rotation.y=a;}cy(.52,.52,.03,dm('#5b4a3e'),0,.012,0,g);
  for(let i=0;i<4;i++){const o=cy(.065,.075,.86,dm(i%2?'#8c5a3c':'#7a4a30'),0,.17,0,g);o.rotation.set(1.18,i*Math.PI/4+.3,0,'YXZ');}
  const log=(x,z,r,l)=>{const p=group(x,.19,z,g);p.rotation.y=r;const o=cy(.2,.2,l,dm('#9a6a41'),0,0,0,p);o.rotation.z=Math.PI/2;[-1,1].forEach(d=>{const e=cy(.165,.165,.02,dm('#e6c594'),d*l/2,0,0,p);e.rotation.z=Math.PI/2;});};log(0,-1.12,0,1.35);log(-1.12,.22,Math.PI/2+.12,1.05);log(1.14,.2,Math.PI/2-.12,1.05);
  C.flames=[[0,0,.3,.95,'#ff7a2f'],[.13,.08,.2,.66,'#ff9a2e'],[-.14,.05,.2,.6,'#ff8a2e'],[0,.12,.17,.62,'#ffc13a'],[.02,.17,.1,.38,'#fff0a0']].map(([x,z,r,h,c],i)=>{const o=turned([[0,0],[r*.75,h*.1],[r,h*.28],[r*.72,h*.55],[r*.3,h*.82],[0,h]],basic(c),x,.12,z,g);o.userData.live=true;return o;});
  const halo=tex(canvas(128,128,q=>{const a=q.createRadialGradient(64,64,4,64,64,64);a.addColorStop(0,'rgba(255,255,255,1)');a.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=a;q.fillRect(0,0,128,128);}));C.pool=add(new THREE.PlaneGeometry(6,6),basic('#ff9a3d',{map:halo,transparent:true,opacity:.2,depthWrite:false,blending:THREE.AdditiveBlending}),0,.045,0,g);C.pool.rotation.x=-Math.PI/2;C.pool.userData={live:true,raw:true};
  {const n=16,t=new THREE.BufferGeometry();t.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));C.sparks=new THREE.Points(t,new THREE.PointsMaterial({color:'#ffd36b',size:.09,transparent:true,opacity:.9,depthWrite:false}));C.sparks.frustumCulled=false;g.add(C.sparks);C.n=n;}
  C.notes=[0,1,2,3,4].map(i=>{const o=add(new THREE.PlaneGeometry(.42,.42),basic('#ffffff',{transparent:true,depthWrite:false,map:tex(canvas(96,96,q=>{q.font='700 84px Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';q.lineWidth=12;q.lineJoin='round';q.strokeStyle='#ffffff';const s=i%2?'\u266B':'\u266A';q.strokeText(s,48,52);q.fillStyle=['#e4572e','#2f8f86','#7b5fd0','#d98a1f','#3b5878'][i];q.fillText(s,48,52);}))}),0,0,0,g);o.visible=false;o.userData={live:true,raw:true,t:9};return o;});
  /* the ukulele leans on the log while nobody plays */
  C.makeUke=par=>{const u=grp(0,0,0,par),w=new THREE.MeshLambertMaterial({color:'#d08a45'}),k=new THREE.MeshLambertMaterial({color:'#7a4a30'}),l=new THREE.MeshLambertMaterial({color:'#fff6e2'});[[0,.19],[.23,.145]].forEach(([x,r])=>{const o=add(new THREE.CylinderGeometry(r,r,.1,26),w,x,0,0,u);o.rotation.x=Math.PI/2;const e=ring(r-.004,.012,l,x,0,.05,u);});box(.18,.24,.1,w,.13,-.12,0,u);const h=add(new THREE.CircleGeometry(.06,20),k,.14,0,.053,u);box(.46,.055,.045,k,.55,-.0275,.035,u);box(.14,.095,.05,w,.83,-.0475,.03,u);box(.03,.12,.03,k,-.05,-.06,.055,u);[-.015,-.005,.005,.015].forEach(y=>box(.86,.003,.003,l,.37,y*1.3,.066,u));[-1,1].forEach(d=>[.79,.87].forEach(x=>sp(.018,l,x,d*.06,.03,u)));return u;};
  C.rest=C.makeUke(g);C.rest.position.set(.92,.3,-.95);C.rest.rotation.set(-.25,-.2,1.25);casts(C.rest);live(C.rest);casts(g);C.pool.castShadow=false;C.flames.concat(C.notes).forEach(o=>{o.castShadow=false;});
  const pal=C.pal=person(g,-1.12,.22,Math.PI/2-.12,.92,'tails','#c98d62','#2a1d18');pal.g.position.y=.24;done(pal);const arm=(a,d,x,y,z)=>a.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),ms.set(d*x,y,z).normalize());
  dayTicks.push(t=>{const on=parts.party?1:0;C.mix=(C.mix||0)+(on-(C.mix||0))*.06;const m=C.mix,b=t*Math.PI*1.8,c=Math.abs(Math.sin(b/2));[pal.L,pal.R].forEach((a,i)=>{const d=i?1:-1;arm(a,d,.12-(.62-c*.24)*m,-.8+.55*m,.55+.35*m);});pal.head.rotation.set(-.04+Math.sin(b/2)*.06*m,Math.sin(t*.6)*.25*(1-m)-.25*m,Math.sin(b/2)*.14*m);pal.body.rotation.z=Math.sin(b/2)*.05*m;pal.shins.forEach((q,i)=>{q.rotation.x=-Math.max(0,Math.sin(b/2+i*Math.PI))*.35*m;});blink(pal,t,5);
   C.flames.forEach((o,i)=>{const s=1+Math.sin(t*(9+i*1.7)+i*2)*.13+Math.sin(t*17+i)*.06;o.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s));o.rotation.z=Math.sin(t*5+i*1.3)*.07;});
   const p=C.sparks.geometry.attributes.position;for(let i=0;i<C.n;i++){const k=(t*(.32+i%4*.06)+i*.137)%1,a=i*2.4;p.setXYZ(i,Math.cos(a)*(.1+k*.35)+Math.sin(t*2+i)*.08,.5+k*2.1,Math.sin(a)*(.1+k*.3));}p.needsUpdate=true;});
  const zone=add(new THREE.CylinderGeometry(1.5,1.5,1.5,14),new THREE.MeshBasicMaterial({visible:false}),0,.7,0,g);zone.userData={live:true,raw:true,run:()=>sitFire(),spot:[(2+6.8)*Math.SQRT1_2,(6.8-2)*Math.SQRT1_2],on:()=>inRoom()&&!dark&&!room.ride};room.picks.push(zone);}
 /* a dog and two cats run free on the grass. They chase each other, rest, visit the picnic and play with a ball, and they sit down when the visitor comes close */
 {const pet=(kind,coat,dark,light,k)=>{const dog=kind==='dog',g=group(0,0,0,garden),m=std(coat),n=std(dark),w=std(light),pink=std('#f0a096');g.scale.setScalar(k);g.name='pet-'+kind;const b=group(0,.46,0,g);
   /* the coat is painted on: a light belly, and stripes or a dark back */
   const fur=print(512,256,(q,W,H)=>{q.fillStyle=coat;q.fillRect(0,0,W,H);q.fillStyle=dark;if(dog){q.beginPath();q.ellipse(W*.5,H*.56,W*.2,H*.33,0,0,7);q.fill();}if(kind==='tabby'){q.fillRect(W*.488,0,W*.024,H);for(let i=0;i<8;i++)[-1,1].forEach(d=>{q.beginPath();q.ellipse(W*(.5+d*.115),18+i*31,W*.12,6.5,d*.14,0,7);q.fill();});}
    q.fillStyle=light;[0,W].forEach(x=>{q.beginPath();q.ellipse(x,H*.42,W*(dog?.17:.14),H*.62,0,0,7);q.fill();});});
   const o=turned([[0,-.44],[.1,-.42],[.17,-.35],[.207,-.23],[.2,-.09],[.196,.04],[.21,.16],[.214,.26],[.18,.35],[.1,.41],[0,.43]],fur,0,0,0,b);o.rotation.set(Math.PI/2,0,0);o.scale.set(.93,1,.98);
   sp(.15,m,0,.11,.33,b,1,1.05,.95);sp(.135,w,0,-.02,.335,b,.9,1.15,.8);
   const h=group(0,.24,.45,b),eyes=group(0,.085,0,h),ears=[];
   [-1,1].forEach(d=>{const x=d*(dog?.088:.1),z=dog?.196:.198;if(kind==='grey'){sp(.046,std('#e9b949',{roughness:.3}),x,0,z-.012,eyes,1,1.12,.6);sp(.031,ink2,x*.98,0,z+.006,eyes,.8,1.25,.6);}else sp(.041,ink2,x,0,z-.008,eyes,1,1.2,.65);sp(.013,white,x+.014,.02,z+.019,eyes);});live(eyes);
   if(dog){sp(.225,m,0,.06,-.01,h,1.02,1,.98);sp(.118,w,0,-.025,.185,h,1,.8,1.15);sp(.075,w,0,.165,.172,h,.42,1.5,.26).rotation.x=-.5;sp(.044,ink2,0,.03,.312,h,1.2,.85,.8);sp(.01,white,.012,.05,.342,h);limb([[-.07,-.035,.272],[-.05,-.056,.286],[-.022,-.062,.303],[0,-.05,.312],[.022,-.062,.303],[.05,-.056,.286],[.07,-.035,.272]],.0065,ink2,h);sp(.036,std('#ee7f7c'),0,-.092,.287,h,.85,1.15,.4).rotation.x=.35;[-1,1].forEach(d=>{sp(.024,n,d*.085,.168,.166,h,1.25,.65,.4).rotation.z=-d*.25;
     const e=group(d*.185,.17,-.02,h);sp(.125,n,d*.035,-.115,.015,e,.42,1.2,.82);sp(.07,n,0,-.01,0,e,.9,.7,.95);shady(e);ears.push(live(e));});}
   else{sp(.235,m,0,.06,0,h,1.08,.93,.94);[-1,1].forEach(d=>{sp(.064,w,d*.046,-.035,.195,h,1.1,.85,.75);
     const e=grp(d*.135,.235,-.01,h);e.rotation.set(-.08,0,-d*.3);const a=add(new THREE.ConeGeometry(.095,.19,20),kind==='grey'?n:m,0,.055,0,e);a.scale.z=.55;const c=add(new THREE.ConeGeometry(.06,.13,20),pink,0,.04,.03,e);c.scale.z=.4;
     [-1,0,1].forEach(i=>{const y=add(new THREE.CylinderGeometry(.0035,.0035,.17,5),w,d*.185,-.03+i*.024,.175,h);y.rotation.set(0,d*.45,Math.PI/2+d*i*.16);});});
    sp(.05,w,0,-.075,.18,h,1,.6,.8);sp(.021,pink,0,.0,.24,h,1.25,.8,.8);limb([[-.052,-.036,.232],[-.036,-.05,.24],[-.016,-.05,.246],[0,-.036,.247],[.016,-.05,.246],[.036,-.05,.24],[.052,-.036,.232]],.0055,ink2,h);
    if(kind==='tabby')[[0,1.15],[-.055,.85],[.055,.85]].forEach(([x,l])=>{const y=sp(.05,n,x,.218,.135,h,.24,l,.3);y.rotation.set(-.85,0,-x*3);});if(kind==='tabby')[-1,1].forEach(d=>[0,1].forEach(i=>{const y=sp(.04,n,d*.236,.05-i*.05,.05,h,.3,.25,1.1);y.rotation.y=d*.1;}));if(kind==='grey')sp(.05,w,0,.07,.2,h,.5,1.5,.5);}
   /* a red scarf for the dog, a collar with a bell for the cats */
   {const c=grp(0,.125,.345,b),q=std(dog?'#e4572e':kind==='grey'?'#4fa9a2':'#e4572e'),r=ring(dog?.158:.15,dog?.034:.024,q,0,0,0,c);c.rotation.x=.95;if(dog){const f=new THREE.Shape();f.moveTo(-.135,0);f.lineTo(.135,0);f.quadraticCurveTo(.05,-.1,0,-.2);f.quadraticCurveTo(-.05,-.1,-.135,0);const y=add(new THREE.ExtrudeGeometry(f,{depth:.012,bevelEnabled:true,bevelSize:.008,bevelThickness:.006,bevelSegments:2}),q,0,.14,.375,b);y.position.set(0,.03,.44);y.rotation.x=.12;[[-.05,-.045],[.05,-.045],[0,-.11]].forEach(([u,v])=>sp(.014,w,u,.03+v,.462+v*.11,b,1,1,.4));}else sp(.034,std('#f2c14e',{roughness:.35,metalness:.3}),0,-.03,.475,b);}
   const tail=group(0,.1,-.4,b);if(dog){limb([[0,0,.03],[0,.1,-.08],[0,.24,-.13],[0,.34,-.08]],.042,n,tail);sp(.052,w,0,.345,-.075,tail,1,1.35,1);sp(.05,n,0,.0,.02,tail);}
   else{const y=kind==='tabby'?print(256,16,(q,W,H)=>{q.fillStyle=coat;q.fillRect(0,0,W,H);q.fillStyle=dark;for(let i=0;i<6;i++)q.fillRect(24+i*40,0,17,H);}):m;limb([[0,0,.04],[0,.03,-.14],[0,.2,-.27],[0,.4,-.24],[0,.52,-.32]],.04,y,tail);sp(.042,kind==='tabby'?n:w,0,.525,-.325,tail,1,1.25,1);}
   const legs=[[-.115,.26],[.115,.26],[-.12,-.26],[.12,-.26]].map(([x,z],i)=>{const l=group(x,-.1,z,b);if(i>1)sp(.12,dog?n:m,0,-.0,.01,l,.72,1.12,1.12);add(new THREE.CylinderGeometry(i>1?.066:.062,.048,.32,14),m,0,-.15,0,l);cy(.0535,.0525,.09,w,0,-.255,0,l);sp(.062,w,0,-.318,.025,l,1,.68,1.32);shady(l);live(l);return l;});
   [h,tail].forEach(o=>{shady(o);live(o);});const trunk=b.children.filter(o=>!legs.includes(o)&&o!==h&&o!==tail);trunk.forEach(o=>{shady(o);live(o,true);});return {g,b,h,tail,legs,dog,eyes,ears};};
  const R2=Math.SQRT1_2,okay=(u,v)=>Math.hypot(u/11.8,(v+.9)/9.8)<1&&onIsle((u+v)*R2,(v-u)*R2);
  const open=(a,b,c,d)=>{const n=Math.ceil(Math.hypot(c-a,d-b)/.2);for(let i=1;i<=n;i++)if(!okay(a+(c-a)*i/n,b+(d-b)*i/n))return false;return true;};
  /* a way around the things on the grass: a straight line, or the shortest way over a grid of small steps */
  const NX=35,NZ=27,cu=k=>(k%NX)*.7-11.9,cv=k=>(k/NX|0)*.7-9.6;let links=null;
  const map=()=>{links=[];for(let k=0;k<NX*NZ;k++){const l=[];if(okay(cu(k),cv(k)))for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const i=k%NX+a,j=(k/NX|0)+b,n=j*NX+i;if((a||b)&&i>=0&&j>=0&&i<NX&&j<NZ&&open(cu(k),cv(k),cu(n),cv(n)))l.push(n);}links.push(l);}};
  const nearest=(u,v)=>{let b=-1,d=1e9;links.forEach((l,k)=>{const e=Math.hypot(cu(k)-u,cv(k)-v);if(l.length&&e<d){d=e;b=k;}});return b;};
  const route=(a,b,c,d)=>{if(open(a,b,c,d))return [[c,d]];if(!links)map();const s=nearest(a,b),g=nearest(c,d),from=new Map([[s,-1]]),todo=[s];for(let i=0;i<todo.length&&!from.has(g);i++)links[todo[i]].forEach(n=>{if(!from.has(n)){from.set(n,todo[i]);todo.push(n);}});
   if(!from.has(g))return [];const way=[];for(let k=g;k!==-1;k=from.get(k))way.unshift([cu(k),cv(k)]);if(okay(c,d))way.push([c,d]);const out=[];let p=[a,b],i=0;while(i<way.length){let j=way.length-1;while(j>i&&!open(p[0],p[1],way[j][0],way[j][1]))j--;out.push(p=way[j]);i=j+1;}return out;};
  const anywhere=(u,v,far)=>{for(let i=0;i<60;i++){const a=-10+Math.random()*20,b=-6+Math.random()*14;if(okay(a,b)&&Math.hypot(a-u,b-v)>far&&Math.hypot(a-hu,b-hv)>2.8)return [a,b];}return [0,6.6];};
  const make=(q,u,v,name,k)=>Object.assign(q,{u,v,name,yaw:1.5,sp:0,way:[],re:0,rest:0,cool:0,sit:0,f:k,k,happy:0,near:false,still:0,seen:0,bored:0,job:'roam',left:9,lead:null,spot:null,lie:0,nose:0});
  const cat=make(pet('tabby','#f0a052','#cf7328','#fff3df',1),-7.8,4.6,'orange cat',0),dog=make(pet('dog','#dd9f5e','#96602f','#fff8ea',1.3),-9,6,'dog',1),cat2=make(pet('grey','#98a3b0','#75808e','#fbf7ef',.97),-6.6,3.2,'grey cat',2);
  pets.push(cat,dog,cat2);
  /* the beach ball */
  const bb=group(1.5,.3,5.4,garden),skin=group(0,0,0,bb),toy={u:1.5,v:5.4,y:0,a:0,b:0,c:0};['#e4572e','#fffaf0','#f2c14e','#fffaf0','#4fa9a2','#fffaf0'].forEach((c,i)=>add(new THREE.SphereGeometry(.3,8,18,i*Math.PI/3,Math.PI/3),std(c,{roughness:.45}),0,0,0,skin));shady(skin);live(skin);
  const kick=(yaw,f)=>{toy.a=Math.sin(yaw)*f;toy.b=Math.cos(yaw)*f;toy.c=2.1+Math.random()*1.3;},spin=new THREE.Quaternion(),axis=new THREE.Vector3();
  const roll=dt=>{let a=toy.u+toy.a*dt,b=toy.v+toy.b*dt;if(!okay(a,toy.v)){toy.a*=-.7;a=toy.u;}if(!okay(a,b)){toy.b*=-.7;b=toy.v;}const du=a-toy.u,dv=b-toy.v,d=Math.hypot(du,dv);if(okay(a,b)||!okay(toy.u,toy.v)){toy.u=a;toy.v=b;}
   if(d>1e-4){skin.quaternion.premultiply(spin.setFromAxisAngle(axis.set(dv/d,0,-du/d),d/.3));}toy.y+=toy.c*dt;toy.c-=9*dt;if(toy.y<0){toy.y=0;toy.c=toy.c<-1?-toy.c*.5:0;}const s=Math.exp(-dt*(toy.y>0?.4:1.3));toy.a*=s;toy.b*=s;bb.position.set(toy.u,.3+toy.y,toy.v);};
  /* little hearts when a pet is happy */
  const hs=new THREE.Shape();hs.moveTo(0,-.12);hs.bezierCurveTo(-.2,.02,-.13,.17,0,.07);hs.bezierCurveTo(.13,.17,.2,.02,0,-.12);const hearts=[0,1,2,3,4,5].map(i=>{const o=add(new THREE.ShapeGeometry(hs,10),basic(i%2?'#ff7f8f':'#e4572e',{side:THREE.DoubleSide,transparent:true}),0,0,0,cosy);o.visible=false;o.userData.live=true;return {o,t:9};});let nextHeart=0;
  const heart=q=>{const h=hearts[nextHeart++%6],a=q.u+(Math.random()-.5)*.5,b=q.v+(Math.random()-.5)*.3;h.t=0;h.o.position.set((a+b)*R2,q.dog?1.35:1.05,(b-a)*R2);h.o.visible=true;};
  const turn=(q,to,k)=>{q.yaw+=Math.atan2(Math.sin(to-q.yaw),Math.cos(to-q.yaw))*Math.min(1,k);};
  /* each one has its own things to do. After a while two or all three meet to play, then they part again */
  const spots2=[[5.1,5.3],[6.5,6],[7.8,5.95]],shore=[[-5.7,4.25],[-4.4,4.15],[-3.1,4.25]],trio=[cat,dog,cat2];
  const likes=[['ducks','nap','picnic','roam','ball'],['sniff','picnic','roam','ball','ducks','nap'],['nap','roam','ducks','sniff','picnic']],stages=['apart','all','apart','pair'];let stage=-1,left=0,before=0,hu=0,hv=0;
  const start=(q,job,len,lead)=>{q.job=job;q.left=len;q.lead=lead||null;q.way=[];q.re=q.rest=q.cool=0;q.going=false;q.spot=null;};
  const own1=q=>{const busy=trio.filter(o=>o!==q).map(o=>o.job),l=likes[q.k].filter(j=>j!==q.job&&!busy.includes(j));start(q,l[Math.random()*l.length|0]||'roam',10+Math.random()*8);};
  const play=(l,len)=>{if(Math.random()<.5)l.forEach(q=>start(q,'ball',len+9));else l.forEach((q,i)=>start(q,i?'chase':'run',len+9,l[i-1]));};
  const nextStage=()=>{const s=stages[++stage%stages.length],l=trio.slice().sort(()=>Math.random()-.5);left=s==='apart'?30+Math.random()*10:18;if(s==='all')play(l,left);else if(s==='pair'){play(l.slice(0,2),left);own1(l[2]);}else l.forEach(own1);};
  lawnTicks.push(t=>{const dt=Math.max(0,Math.min(.05,t-before));before=t;const p=room.bod.parent.position,mu=(p.x-p.z)*R2,mv=(p.x+p.z)*R2,riding=!!room.ride,vu=dt?(mu-hu)/dt:0,vv=dt?(mv-hv)/dt:0;hu=mu;hv=mv;
   left-=dt;if(left<0&&!pets.some(q=>q.happy)&&!parts.party&&!trio.some(q=>q.job==='eat'))nextStage();if(parts.feed.go){parts.feed.go=false;trio.forEach(q=>{start(q,'eat',22);q.eat=0;q.near=false;});}trio.forEach(q=>{if(parts.party&&q.job!=='fire')start(q,'fire',1e6);else if(!parts.party&&q.job==='fire')own1(q);});
   trio.forEach((q,i)=>{const du=mu-q.u,dv=mv-q.v,d=Math.hypot(du,dv);let want=0,aim=null,sit=false,lie=false,nose=false;q.left-=dt;if(q.left<0&&!q.near)own1(q);const mood=q.job;q.bored=Math.max(0,q.bored-dt);q.near=!riding&&!q.bored&&q.job!=='eat'&&d<(q.near?2.6:2);
    /* after a few seconds without a pat they get up and play on */
    q.seen=q.near&&!q.happy?q.seen+dt:0;if(q.seen>6+q.k*1.5){q.seen=0;q.bored=10;q.near=false;q.going=false;q.rest=0;}q.happy=Math.max(0,q.happy-dt);q.cool=Math.max(0,q.cool-dt);q.re-=dt;
    const to=(u,v,gap)=>{const e=Math.hypot(u-q.u,v-q.v);if(e<gap){q.way=[];return true;}if(q.re<=0||!q.way.length){q.way=route(q.u,q.v,u,v);q.re=.35;}return false;};
    if(q.near){sit=true;q.way=[];turn(q,Math.atan2(du,dv),dt*7);if(q.happy>0&&d>1.05){const a=q.u+du/d*dt*1.1,b=q.v+dv/d*dt*1.1;if(okay(a,b)){q.u=a;q.v=b;}}if(q.happy>0&&Math.random()<dt*3.4)heart(q);}
    else if(mood==='picnic'){if(to(...spots2[i],.3)){sit=true;aim=Math.atan2(7.9-q.u,3.6-q.v);}else want=2;}
    else if(mood==='eat'){const F=parts.feed,b=F.at[i];if(to(b,q.dog?3.72:3.55,.28)){aim=Math.atan2(b-q.u,2.87-q.v);if(F.t>1.4){nose=true;q.eat+=dt;F.fill[i]=Math.max(0,1-q.eat/5.5);if(Math.random()<dt*1.5)heart(q);if(q.eat>6)own1(q);}}else want=2.7;}
    else if(mood==='fire'){if(to(...[[1.6,8.4],[5.7,6.8],[1.5,7.2]][i],.3)){sit=true;aim=Math.atan2(3.7-q.u,7.2-q.v);}else want=2.3;}
    else if(mood==='ball'){const e=Math.hypot(toy.u-q.u,toy.v-q.v);if(q.cool>0)aim=Math.atan2(toy.u-q.u,toy.v-q.v);else if(e<.72&&toy.y<.6){let best=q.yaw,far=0;for(let k=0;k<9;k++){const a=q.yaw+(k-4)*.32,s=Math.sin(a),c=Math.cos(a);let l=0;while(l<6&&okay(toy.u+s*l,toy.v+c*l))l+=.4;l+=Math.random()*1.5;if(l>far){far=l;best=a;}}kick(best,3.4+Math.random()*1.8);q.cool=.7+i*.5+Math.random();}else{to(toy.u,toy.v,.2);want=q.dog?3.1:2.9;}}
    else if(mood==='run'){if(!q.way.length)q.way=route(q.u,q.v,...anywhere(q.u,q.v,5));want=2.9;}
    else if(mood==='chase'){const f=q.lead;if(!to(f.u,f.v,1.8))want=3;else aim=Math.atan2(f.u-q.u,f.v-q.v);}
    /* watch the ducks, take a nap, or sniff from place to place */
    else if(mood==='ducks'){if(to(...shore[i],.3)){sit=true;aim=Math.atan2(-4.4-q.u,6.2-q.v);}else want=1.7;}
    else if(mood==='nap'){if(!q.spot)q.spot=anywhere(q.u,q.v,2);if(to(...q.spot,.35))lie=true;else want=1.5;}
    else if(mood==='sniff'){if(q.rest>0){q.rest-=dt;nose=true;if(q.rest<=0)q.spot=null;}else{if(!q.spot)q.spot=anywhere(q.u,q.v,1.5);if(to(...q.spot,.35))q.rest=2+Math.random()*2;else want=1.2;}}
    else{if(q.rest>0){q.rest-=dt;sit=q.lazy;}else if(!q.way.length){if(q.going){q.going=false;q.rest=1.5+Math.random()*4;q.lazy=Math.random()<.7;}else{q.going=true;q.way=route(q.u,q.v,...anywhere(q.u,q.v,2));}}else want=1.35;}
    /* walk */
    while(q.way.length&&Math.hypot(q.way[0][0]-q.u,q.way[0][1]-q.v)<.3)q.way.shift();const n=q.way[0];if(!n)want=0;q.sp+=(want-q.sp)*Math.min(1,dt*6);let gone=0;
    if(n&&want){const dir=Math.atan2(n[0]-q.u,n[1]-q.v);turn(q,dir,dt*8);const s=q.sp*dt,step=a=>{const x=q.u+Math.sin(a)*s,z=q.v+Math.cos(a)*s;if(okay(x,z)||!okay(q.u,q.v)){q.u=x;q.v=z;gone=s;return true;}return false;};if(!step(q.yaw)&&![0,.5,-.5,1,-1,1.5,-1.5,2.1,-2.1].some(a=>step(dir+a))){q.still+=dt;if(q.still>.3){q.still=0;q.way=[];q.re=0;}}else q.still=0;}
    else if(aim!==null)turn(q,aim,dt*6);
    /* nobody stands inside somebody else */
    const apart=(a,b,r,w)=>{const x=q.u-a,z=q.v-b,e=Math.hypot(x,z);if(e<r&&e>.001){const k=Math.min(dt*3.2,(r-e)*Math.min(1,dt*9)),g=w&&want?dt*1.8:0,u=q.u+x/e*k-z/e*g,v=q.v+z/e*k+x/e*g;if(okay(u,v)){q.u=u;q.v=v;}}};[cat,dog,cat2].forEach(o=>{if(o!==q)apart(o.u,o.v,.95,1);});if(!riding)apart(mu,mv,.95,1);
    /* pose: running and sitting melt into each other */
    q.sit+=((sit&&q.sp<.5?1:0)-q.sit)*Math.min(1,dt*7);q.lie+=((lie&&q.sp<.5?1:0)-q.lie)*Math.min(1,dt*4);q.nose+=((nose&&q.sp<.6?1:0)-q.nose)*Math.min(1,dt*6);const s=q.sit,L=q.lie,N=q.nose,r=Math.min(1,q.sp/2.4)*(1-s)*(1-L);q.f+=gone*(q.dog?3:3.7);const f=q.f,joy=q.happy>0?1:0;
    q.g.position.set(q.u,0,q.v);q.g.rotation.y=q.yaw;q.b.scale.y=1+L*Math.sin(t*1.7+q.k)*.035;q.h.position.y=.24-L*.13-N*.12;q.b.position.y=.46-s*.1-L*.25+Math.abs(Math.sin(f))*.12*r+joy*Math.abs(Math.sin(t*9))*.03;q.b.rotation.set(Math.cos(f)*.12*r-s*.5+N*.12,0,joy*Math.sin(t*9)*.05);
    q.h.rotation.set(-Math.cos(f)*.1*r+L*.16+N*(.62+Math.sin(t*11)*.07)+s*(q.near?.12:.42),s*(q.near?0:Math.sin(t*.9+q.k)*.45),s*Math.sin(t*1.3+q.k)*(q.near?.16:.05));q.legs.forEach((l,j)=>{l.rotation.x=Math.sin(f+(j<2?0:2.4)+(j%2?.5:0))*.85*r+s*(j<2?.5:-.9)+L*(j<2?-1.45:1.3);});
    {const e=(t+q.k*1.3)%(3.9+q.k*.6);q.eyes.scale.y=Math.min(1-L*.9,e<.16?Math.max(.1,Math.abs(e-.08)/.08):1);}q.ears.forEach((e,j)=>{e.rotation.z=(j?1:-1)*(.16+Math.abs(Math.sin(f))*.75*r+joy*Math.abs(Math.sin(t*9))*.2);});
    q.tail.rotation.set(q.dog?-s*.5:Math.sin(f)*.12*r,0,Math.sin(t*(q.dog?(joy||q.near?17:11):(joy?7:3))+q.k)*(q.dog?.6:.24)*(1-L*.85));});
   /* the visitor can kick the ball too */
   {const x=toy.u-mu,z=toy.v-mv,e=Math.hypot(x,z),w=Math.hypot(vu,vv);if(!riding&&e<.75&&w>.8&&w<9&&toy.y<.5&&x*vu+z*vv>0)kick(Math.atan2(vu*.7+x/e*w*.3,vv*.7+z/e*w*.3),w*1.35);}
   if(dt)roll(dt);
   hearts.forEach(h=>{if(h.t>1.6){h.o.visible=false;return;}h.t+=dt;h.o.position.y+=dt*.65;h.o.quaternion.copy(cam.quaternion);h.o.scale.setScalar(Math.min(1,h.t*5)*1.15);h.o.material.opacity=Math.min(1,(1.6-h.t)*2);});});}
 /* a picnic blanket on the right */
 {const g=parts.picnic=group(7.9,0,3.9,garden);g.rotation.y=-.12;const o=add(new THREE.BoxGeometry(2.9,.03,2.1),std('#ffffff',{map:tex(canvas(256,192,(q,w,h)=>{q.fillStyle='#fff6e2';q.fillRect(0,0,w,h);q.globalAlpha=.55;q.fillStyle='#e4572e';for(let i=0;i<8;i+=2)q.fillRect(i*32,0,32,h);for(let i=0;i<6;i+=2)q.fillRect(0,i*32,w,32);}))}),0,.0,0,g);
  box(.7,.36,.46,std('#b98350'),-.75,.02,-.45,g);box(.74,.06,.5,std('#97613a'),-.75,.38,-.45,g);add(new THREE.TorusGeometry(.28,.03,8,18,Math.PI),wood,-.75,.42,-.45,g);
  add(new THREE.CylinderGeometry(.3,.24,.08,20),cream,.4,.06,.15,g);[[.32,.1,'#e4572e'],[.5,.16,'#f2c14e'],[.42,.26,'#5da862']].forEach(([x,z,k])=>add(new THREE.SphereGeometry(.1,12,10),std(k),x,.17,z,g));
  /* plates of sandwiches, melon and cookies, a strawberry cake, a bowl of strawberries, juice and bread */
  const plate=(x,z,r)=>add(new THREE.CylinderGeometry(r,r*.8,.035,28),eat.cup,x,.045,z,g),serve=(n,x,y,z,ry,rx,k)=>{const o=food[n](g).g;o.position.set(x,y,z);o.rotation.set(rx||0,ry,0,'YXZ');o.scale.setScalar(k||1.15);};
  plate(-.66,.34,.27);[-.15,-.05,.05,.15].forEach((x,i)=>serve('sandwich',-.66+x,.062,.34,Math.PI/2+.1*(i%2),-.14));
  plate(.42,-.55,.28);[-.12,0,.12].forEach((z,i)=>serve('melon',.42+(i-1)*.03,.062,-.55+z,.15*(i-1),-.3,1.25));
  plate(1.02,.4,.23);[[-.09,-.06,0],[.09,-.05,1],[0,.09,2],[.01,.01,3]].forEach(([x,z,i])=>serve('cookie',1.02+x,i===3?.105:.08,.4+z+.1,i,-Math.PI/2,1.1));
  plate(1.02,-.52,.22);serve('sandwich',.95,.062,-.5,.5,-.14);serve('cookie',1.12,.08,-.42,1,-Math.PI/2,1);serve('cup',1.33,.03,-.24,0,0,1.1);
  plate(.06,.7,.27);add(new THREE.CylinderGeometry(.2,.2,.09,30),eat.cookie,.06,.105,.7,g);add(new THREE.CylinderGeometry(.203,.203,.022,30),eat.berry,.06,.158,.7,g);add(new THREE.CylinderGeometry(.205,.2,.07,30),eat.cream,.06,.2,.7,g);for(let i=0;i<7;i++){const w=i*Math.PI*2/7;add(new THREE.SphereGeometry(.035,10,8),eat.berry,.06+Math.sin(w)*.14,.255,.7+Math.cos(w)*.14,g);}
  add(new THREE.CylinderGeometry(.18,.12,.1,24),eat.skin,.76,.08,.8,g);[[-.07,0],[.07,.02],[0,-.08],[.01,.08],[0,0]].forEach(([x,z],i)=>add(new THREE.SphereGeometry(.058,12,10),eat.berry,.76+x,i===4?.2:.145,.8+z,g).scale.set(1,1.15,1));
  add(new THREE.CylinderGeometry(.09,.11,.26,20),eat.juice,-.16,.16,.12,g);add(new THREE.CylinderGeometry(.075,.09,.07,20),eat.cup,-.16,.325,.12,g);const jug=add(new THREE.TorusGeometry(.075,.016,8,18,Math.PI),eat.cup,-.25,.18,.12,g);jug.rotation.z=Math.PI/2;
  [[-.9,.25],[-.62,-.2]].forEach(([x,z])=>{const o=add(new THREE.CylinderGeometry(.05,.05,.5,14),eat.crust,x,.52,-.45,g);o.rotation.z=z;add(new THREE.SphereGeometry(.05,12,8),eat.crust,x-Math.sin(z)*.25,.52+Math.cos(z)*.25,-.45,g);});
  shady(g);friends(g);}
 /* a small pond with stones around it, water lilies and two ducks */
 {const g=group(-4.4,0,6.2,garden),disc=(rx,rz,y,c,x,z)=>{const o=add(new THREE.CircleGeometry(1,56),dm(c),x||0,y,z||0,g);o.rotation.x=-Math.PI/2;o.scale.set(rx,rz,1);o.receiveShadow=true;};
  disc(2.42,1.3,.02,'#80c3d1');disc(2.05,.98,.04,'#6bb4c9',.1,.05);
  for(let i=0;i<32;i++){const a=i/32*Math.PI*2,k=.14+(i*7%5)*.018,o=ball(k,std(['#d9cdb8','#c9bca6','#e6dcc9'][i%3]),Math.cos(a)*2.44,.03,Math.sin(a)*1.32,g);o.scale.set(1.2,.62,.95);o.rotation.y=-a;o.castShadow=o.receiveShadow=true;}
  [[1.55,-.45,.3],[1.85,.05,.2],[-1.6,.42,.26]].forEach(([x,z,q],i)=>{const o=add(new THREE.CircleGeometry(q,24,.3,5.7),dm('#5da862'),x,.065,z,g);o.rotation.set(-Math.PI/2,0,i*2);if(i!==1){for(let j=0;j<6;j++){const f=ball(.075,std('#f5b7b1'),x+Math.cos(j*1.05)*.07,.12,z+Math.sin(j*1.05)*.07,g);f.scale.set(.8,.9,.8);}ball(.05,std('#f2c14e'),x,.17,z,g);}});
  const duck=(k,c)=>{const d=group(0,0,0,g),m=std(c),o=std('#f0953f');d.scale.setScalar(k);ball(.24,m,0,.13,0,d).scale.set(.85,.68,1.3);const q=ball(.12,m,0,.2,-.3,d);q.scale.set(.7,.6,1);ball(.145,m,0,.42,.22,d);ball(.07,o,0,.39,.38,d).scale.set(1.1,.45,1.2);[-1,1].forEach(e=>{ball(.022,ink2,e*.075,.46,.33,d);ball(.15,m,e*.17,.17,-.04,d).scale.set(.35,.6,1.15);});shady(d);return live(d);},A=duck(1.15,'#fffaf0'),B=duck(.7,'#f2c14e');
  lawnTicks.push(t=>{[[A,0],[B,-1.05]].forEach(([d,q],i)=>{const s=t*.32+q;d.position.set(Math.cos(s)*1.15,.03+Math.sin(t*2.4+i)*.012,Math.sin(s)*.62);d.rotation.y=Math.atan2(-Math.sin(s)*1.15,Math.cos(s)*.62);});});}
 /* an ice cream cart */
 {const g=parts.cart=group(-10.9,0,3.1,garden),cr=std('#fff6e2'),te=std('#4fa9a2'),re=std('#e4572e');g.rotation.y=.55;box(1.7,.75,.85,cr,0,.42,0,g);box(1.74,.16,.89,te,0,.5,0,g);box(1.86,.08,1.02,wood,0,1.17,0,g);
  [-.55,.55].forEach(x=>{const w=add(new THREE.TorusGeometry(.32,.05,10,28),ink2,x,.37,.5,g);w.scale.z=.8;ball(.07,re,x,.37,.5,g);for(let i=0;i<3;i++){const o=add(new THREE.CylinderGeometry(.016,.016,.62,6),cr,x,.37,.5,g);o.rotation.z=i*Math.PI/3;}});
  add(new THREE.CylinderGeometry(.035,.035,1.5,10),cr,0,1.95,-.1,g);for(let i=0;i<10;i++)add(new THREE.ConeGeometry(1.3,.5,2,1,true,i*Math.PI/5,Math.PI/5),dm(i%2?'#fffdf7':'#4fa9a2',{side:THREE.DoubleSide}),0,2.75,-.1,g);ball(.07,re,0,3.02,-.1,g);
  [['#f5b7b1',-.6],['#fff6e2',-.36],['#8c5a3c',-.12]].forEach(([k,x])=>{const o=add(new THREE.ConeGeometry(.08,.24,14),std('#d9a05b'),x,1.36,.22,g);o.rotation.x=Math.PI;ball(.1,std(k),x,1.53,.22,g);});box(.62,.05,.16,wood,-.36,1.26,.22,g);box(.5,.24,.4,te,.45,1.25,0,g);
  const sg=add(new THREE.PlaneGeometry(1.1,.3),std('#ffffff',{map:tex(canvas(440,120,(q,w,h)=>{q.fillStyle='#e4572e';q.fillRect(0,0,w,h);q.fillStyle='#fff6e2';q.font='700 74px Gabarito,Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('Ice cream',w/2,h/2+4);}))}),0,.9,.431,g);shady(g);sg.castShadow=false;}
 /* where the animals eat: a small stand with three bowls. At night it is the robot charger */
 {const g=group(-7.5,0,2.05,garden),F=parts.feed={g,t:99,go:false,at:[-8.3,-7.5,-6.7],fill:[0,0,0]},te=std('#4fa9a2'),re=std('#e4572e'),cr=std('#fff6e2'),ye=std('#f2c14e');
  [-1.12,1.12].forEach(x=>{box(.1,1.72,.1,wood,x,0,-.42,g);box(.1,1.4,.1,wood,x,0,.28,g);});box(2.3,.62,.07,cr,0,.12,-.42,g);box(2.36,.09,.62,wood,0,.72,-.16,g);[-.9,-.45,0,.45,.9].forEach(x=>box(.05,.62,.09,wood,x,.12,-.41,g));
  for(let i=0;i<8;i++){const o=box(.32,.05,.82,i%2?cr:re,-1.12+i*.32,1.66,-.2,g);o.rotation.x=.38;sp(.16,i%2?cr:re,-1.12+i*.32,1.51,.18,g,1,.55,.25);}
  /* a sack of food, a jar with biscuits and a ball of wool on the shelf */
  {const s=soft(.42,.5,.26,.08,std('#d9b27a'),-.78,1.04,-.18,g);s.rotation.y=.15;box(.3,.2,.02,re,-.76,.95,-.035,g).rotation.y=.15;[[-.07,.02],[.03,-.02],[.08,.05]].forEach(([x,y])=>sp(.028,cr,-.76+x,1.05+y,-.02,g,1,1,.4));cy(.15,.15,.32,std('#d6eef0'),-.18,.97,-.16,g);cy(.16,.16,.06,re,-.18,1.15,-.16,g);[[-.24,.9],[-.13,.93],[-.2,1]].forEach(([x,y])=>sp(.055,std('#b9803f'),x,y,-.02,g,1,1,.4));sp(.16,ye,.36,.97,-.12,g);ring(.15,.014,std('#e0a832'),.36,.97,-.12,g).rotation.y=.8;cy(.11,.09,.2,te,.78,.91,-.14,g);sp(.05,std('#5da862'),.78,1.06,-.14,g,1.6,1.6,1);}
  plate('Pet food',1.45,.4,0,2.32,-.3,g);
  const kib=std('#8f5a2c');F.food=[re,te,ye].map((m,i)=>{const x=(i-1)*.8;turned([[.2,0],[.31,.02],[.27,.17],[.23,.17],[.2,.08],[0,.07]],m,x,0,.82,g);sp(.03,cr,x,.09,1.115,g,1,1,.3);[-1,1].forEach(d=>sp(.017,cr,x+d*.035,.125,1.108,g,1,1,.3));const q=group(x,.1,.82,g);sp(.21,kib,0,0,0,q,1,.38,1);for(let j=0;j<9;j++)sp(.045,std(j%2?'#a86d38':'#754620'),Math.cos(j*2.4)*.13,.06,Math.sin(j*2.4)*.13,q);live(q);q.scale.setScalar(.001);return q;});shady(g);
  F.bits=[0,1,2].map(()=>{const q=group(0,0,0,garden);for(let j=0;j<7;j++)sp(.055,kib,Math.cos(j*2.4)*.14,Math.sin(j*1.7)*.12,Math.sin(j*2.4)*.14,q);live(q);q.traverse(o=>{o.userData.raw=true;});q.visible=false;return q;});
  let was=0;lawnTicks.push(t=>{const dt=Math.max(0,Math.min(.05,t-was));was=t;F.t+=dt;F.food.forEach((q,i)=>{const k=(F.t-i*.16)/.85,b=F.bits[i],l=F.fill[i]*soften((k-.85)/.3);b.visible=k>0&&k<1&&!!F.from;if(b.visible){b.position.set(F.from[0]+(F.at[i]-F.from[0])*k,.95-.8*k+Math.sin(k*Math.PI)*1.1,F.from[1]+(2.87-F.from[1])*k);b.rotation.set(t*7,0,t*5);}q.scale.setScalar(l>.02?.4+.6*l:.001);});});
  const zone=add(new THREE.BoxGeometry(2.7,2,1.7),new THREE.MeshBasicMaterial({visible:false}),0,1,.2,g);zone.userData={live:true,raw:true,run:()=>feedPets(),spot:[(-7.5+3.95)*Math.SQRT1_2,(3.95+7.5)*Math.SQRT1_2],on:()=>inRoom()&&!dark&&!room.ride};room.picks.push(zone);}
 /* two swings, one with a child on it */
 {const g=group(8.1,0,9.1,W),re=std('#e4572e'),cr=std('#fff6e2'),rope=std('#b98f5a');g.rotation.y=-.18;const rod=(a,b,r,m,par)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),o=add(new THREE.CylinderGeometry(r,r,A.distanceTo(B),12),m,0,0,0,par);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.sub(A).normalize());};
  [-1.75,1.75].forEach(x=>{[-.8,.8].forEach(z=>rod([x*1.06,0,z],[x,2.6,0],.075,re,g));rod([x*1.03,1.05,-.48],[x*1.03,1.05,.48],.05,cr,g);});rod([-1.95,2.6,0],[1.95,2.6,0],.085,cr,g);shady(g);
  const seat=x=>{const p=group(x,2.55,0,g),h=group(0,0,0,p);[-.36,.36].forEach(d=>rod([d,0,0],[d,-1.95,0],.018,rope,h));box(.86,.07,.36,wood,0,-1.99,0,h);shady(h);live(h);return p;},one=seat(-.82),two=seat(.82);
  const kid=person(one,0,0,0,.92,'tails','#e8b48c','#4a2f22');kid.g.position.y=-1.94;done(kid);[kid.L,kid.R].forEach((a,i)=>a.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),new THREE.Vector3((i?1:-1)*.4,.9,.06).normalize()));
  dayTicks.push(t=>{const s=Math.sin(t*1.9);one.rotation.x=s*.5;kid.head.rotation.x=-s*.18;kid.head.rotation.y=Math.sin(t*.5)*.25;const c=Math.cos(t*1.9);kid.shins.forEach((q,i)=>{q.rotation.x=-c*.55-.05+i*.06;});kid.tails.forEach(q=>{q.rotation.x=c*.5;});blink(kid,t,3);});seatTwo=two;}
 /* on the home page only this small island shows, on the plain blue */
 {const g=group(0,0,0,mini);g.rotation.y=Q;const a=land(10.2,10.4,LAWN,-.5,'#86ad66',g),b=land(10.7,11.2,-.45,-1.3,'#e9c793',g);[a,b].forEach(o=>{o.scale.set(1.24,1,1.03);o.position.z=-.9;});}
 /* the strange lake: a big question mark over the pond, water that turns, and bubbles */
 {const g=group(-4.4,0,6.2),q=question(g);
  const spin=add(new THREE.CircleGeometry(1,48),basic('#ffffff',{transparent:true,opacity:.85,depthWrite:false,map:tex(canvas(256,256,c=>{c.translate(128,128);for(let a=0;a<5;a++){c.strokeStyle=a%2?'#ff9d92':'#e0281e';c.lineCap='round';for(let i=0;i<60;i++){const r=6+i*1.95,w=a*1.257+i*.075;c.globalAlpha=(1-i/60)*.9;c.lineWidth=16-i*.18;c.beginPath();c.arc(0,0,r,w,w+.12);c.stroke();}}}))}),0,.056,0,g);
  spin.rotation.x=-Math.PI/2;const drops=[0,1,2,3,4,5].map(i=>sp(.07+(i%3)*.03,basic(i%2?'#ffb0a6':'#ffffff',{transparent:true,opacity:.8}),0,0,0,g));g.traverse(o=>{o.userData.live=o.userData.raw=true;});
  parts.mark={g,q,spin};dayTicks.push(t=>{const here=morph&&morph.back?Math.max(.001,over((morph.r-far((-4.4+6.2)*SQ,(6.2+4.4)*SQ))/5)):1,m=morph&&morph.dive?morph.t:0,k=Math.max(0,1-Math.max(0,m-.25)/.5),up=Math.sin(Math.min(1,m/.35)*Math.PI/2)*.55;q.position.y=1.05+Math.sin(t*2)*.12+up-(1-k*k)*3.2;q.rotation.y=Math.sin(t*1.1)*.42+m*m*16;q.scale.setScalar(.9*here*(1+Math.sin(t*4)*.025)*(.25+.75*k));q.visible=!(morph&&!morph.back&&!morph.dive&&morph.t>1)&&k>0;spin.rotation.z=t*(.9+m*5);const w=(1+Math.min(1,m)*.35)*(morph&&!morph.back?Math.max(.001,1-Math.max(0,morph.t-1.5)/.8):here);spin.scale.set(2*w,1.02*w,1);
   drops.forEach((o,i)=>{const s=(t*(.35+(i%3)*.08)+i*.37)%1;o.position.set(Math.sin(i*2.4)*1.3,.1+s*1.5,Math.cos(i*2.4)*.6);o.scale.setScalar(morph&&(morph.back?here<.5:morph.t>1.2)?.001:Math.sin(s*Math.PI)+.001);});});
  /* a click on it walks there, then the question shows */
  const zone=add(new THREE.CylinderGeometry(1.7,1.7,3.6,16),new THREE.MeshBasicMaterial({visible:false}),0,1.7,0,g);zone.scale.z=.7;zone.userData={live:true,raw:true,run:()=>{},spot:[(-4.4+8.4)*Math.SQRT1_2,(8.4+4.4)*Math.SQRT1_2],on:()=>inRoom()&&!dark};room.picks.push(zone);}
 dayTicks.concat(lawnTicks).forEach(f=>f(0));live(parts.town);
 const twins=[['feed',parts.feed.g],['camp',parts.camp.g],['picnic',parts.picnic],['cart',parts.cart],['rack',parts.rack],['board',parts.board],['boat',parts.boat],['sky',parts.skyB]];twins.forEach(([,g])=>live(g));
 cosy.remove(mini);join(mini);join(seaside);join(cosy);cosy.add(mini);
 /* cut edges stay crisp, everything else is smooth */
 seaside.traverse(o=>{if(o.isMesh&&crisp.has(o.material)){const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.deleteAttribute('normal');g.computeVertexNormals();o.geometry=g;}});
 /* everything of the day can dissolve when the wave comes. Materials that the furniture shares are copied first */
 const shared=new Set(),note=o=>{if(own.has(o))return;if(o.material)[].concat(o.material).forEach(m=>shared.add(m));o.children.forEach(note);};note(scene);
 const dress=(root,u,all)=>{const copy=new Map();root.traverse(o=>{if(!o.isMesh||o.userData.raw||o.userData.done)return;o.userData.done=true;const f=m=>{if(!all&&!shared.has(m)&&m.userData.melt===undefined)return melt(m,u);if(m.userData.melt===u)return m;if(!copy.has(m)){const k=m.clone();k.userData={};copy.set(m,melt(k,u));}return copy.get(m);};o.material=Array.isArray(o.material)?o.material.map(f):f(o.material);});};
 parts.road.forEach(g=>g.traverse(o=>{o.userData.raw=true;}));Object.keys(extra).forEach(id=>dress(extra[id],front2[id]=tide(),true));dress(parts.town,front2.town,true);twins.forEach(([id,g])=>dress(g,front2['t_'+id]=tide(),true));dress(seaside,front2.sea);dress(cosy,front2.sea);
};


/* the character the visitor walks with. Every look has its own, made of a body, a head, two arms and two legs that swing while walking */
/* things to do on the island: ride the empty swing and pet the animals */
const pets=[];let seatTwo=null;
const swing={push:0,at:0},SQ=Math.SQRT1_2,seatAt=[8.91,9.25],offAt=[8.7,7.75],seatPos=new THREE.Vector3(),seatQ=new THREE.Quaternion(),hang=new THREE.Vector3();
const rideOn=()=>{room.face=null;swing.at=0;room.ride={kind:'swing',at:new THREE.Vector3((seatAt[0]+seatAt[1])*SQ,0,(seatAt[1]-seatAt[0])*SQ),off(){room.ride=null;const p=bod.parent;p.position.set((offAt[0]+offAt[1])*SQ,0,(offAt[1]-offAt[0])*SQ);bod.rotation.x=0;}};};
const petIt=q=>{q.happy=3;q.bored=q.seen=0;const p=bod.parent.position;room.face=Math.atan2((q.u+q.v)*SQ-p.x,(q.v-q.u)*SQ-p.z);};
/* sit down with the friends at the picnic and eat */
const picnicAt=[9.49,2.43],toScene=(u,v,y)=>new THREE.Vector3((u+v)*SQ,y||0,(v-u)*SQ);
const joinIn=()=>{room.face=null;Object.assign(guest,{on:true,t:0,e:0,k:0,from:bod.parent.position.clone(),turn:bod.parent.rotation.y});room.ride={kind:'picnic',at:toScene(...picnicAt),off(){room.ride=null;guest.on=false;guest.food.forEach(f=>{f.g.visible=false;});const p=bod.parent,s=[[9.8,1.35],[10.95,2.7],[8.9,1.3],[0,5.6]].find(([u,v])=>onIsle((u+v)*SQ,(v-u)*SQ))||[0,5.6];p.position.copy(toScene(...s));bod.rotation.x=0;}};};
const hello=()=>room.toast(dark?'Welcome to the night city':'Welcome to the sunny island');
/* the island turns into the city. A wave leaves the lake: grass and sea fall into cubes, the booths fly together and become one house, the pets become robots, the cars on the bridge take off and the town houses grow into towers */
const lakeAt=[(-4.4+6.2)*SQ,(6.2+4.4)*SQ],landAt=[8,8],TOTAL=7.3;
const step01=(x,a,b)=>soften((x-a)/(b-a)),over=k=>k<=0?0:k>=1?1:1+2.3*Math.pow(k-1,3)+1.3*Math.pow(k-1,2),far=(x,z)=>Math.hypot(x-wave.value.x,z-wave.value.y);
const petBot=q=>{q.happy=3;q.bored=q.seen=0;const p=bod.parent.position;room.face=Math.atan2(q.x-p.x,q.z-p.z);};
room.hint=()=>{if(inRoom()&&!morph&&!room.ride&&!room.travelled)room.toast(dark?'Something warm is sleeping in the glass tube':'Something strange is going on at the lake');};
/* put the day or the night clothes on a piece of furniture */
const wear=(o,s)=>{if(own.has(o))return;const e=s.list.get(o);o.visible=e?e[0]:false;if(e&&e[1])o.material=e[1];o.children.forEach(c=>wear(c,s));};
/* a section on its way from its place on the island (0) to its place in the room (1) */
const between=(id,k,lift)=>{const [cx,cz,wx,wz,f,left]=isle[id],r=((left?-Q:Q)+f)*(1-k),x=(wx+wz)*SQ*(1-k)+cx*k,z=(wz-wx)*SQ*(1-k)+cz*k,g=spots[id];g.rotation.y=r;g.position.set(x-cx*Math.cos(r)-cz*Math.sin(r),lift,z+cx*Math.sin(r)-cz*Math.cos(r));};
let toy=null;
/* light effects of the wave: a glowing ring, a bubble around the visitor, little cubes that jump up, and flashes */
const effects=()=>{if(toy)return toy;const fade=tex(canvas(4,64,q=>{const g=q.createLinearGradient(0,0,0,64);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(255,255,255,1)');q.fillStyle=g;q.fillRect(0,0,4,64);})),glowy=(c,o)=>basic(c,Object.assign({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false},o));
 const wall=add(new THREE.CylinderGeometry(1,1,1,96,1,true),glowy('#36d8ff',{map:fade,opacity:.7}),0,0,0,fx),beam=add(new THREE.CylinderGeometry(.7,1.5,11,40,1,true),glowy('#7d4dff',{map:fade,opacity:0,side:THREE.FrontSide}),0,5.5,0,fx);
 const bubble=grp(0,0,0,fx);sp(1,glowy('#7fe6ff',{opacity:.16,side:THREE.FrontSide}),0,0,0,bubble);const rim=ring(1,.022,glowy('#d8f6ff',{opacity:.9}),0,0,0,bubble);sp(.13,glowy('#ffffff',{opacity:.8}),-.42,.55,.55,bubble,1,.6,.4);
 const n=170,bits=new THREE.InstancedMesh(new THREE.BoxGeometry(.2,.2,.2),basic('#ffffff'),n),c=new THREE.Color(),list=[];bits.frustumCulled=false;fx.add(bits);for(let i=0;i<n;i++){const a=i*2.399,r=Math.sqrt((i+.5)/n)*14.5,u=Math.cos(a)*r*1.15,v=Math.sin(a)*r*.95;list.push({x:(u+v)*SQ,z:(v-u)*SQ,t:-1,h:2+(i*37%50)/16,s:.6+(i*17%10)/10});bits.setColorAt(i,c.set([CY,PK,YE,'#8a5cff'][i%4]));}
 const star=tex(canvas(128,128,q=>{const g=q.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(0,0,128,128);}));const flash=[];for(let i=0;i<32;i++){const o=new THREE.Sprite(new THREE.SpriteMaterial({map:star,color:'#ffffff',transparent:true,opacity:0,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,fog:false}));fx.add(o);flash.push({o,t:9,s:1});};let nf=0;
 const streak=i=>{const g=new THREE.PlaneGeometry(.75,1);g.rotateX(-Math.PI/2);g.translate(0,0,-.5);const o=add(g,glowy(i%2?PK:CY,{map:fade,opacity:.85}),0,0,0,fx);o.visible=false;return o;},trail=[0,1,2,3,4,5,6].map(streak),tails=[0,1,2,3,4,5,6,7].map(streak);return toy={trail,tails,wall,beam,bubble,rim,bits,list,flash,pop(x,y,z,s,c){const f=flash[nf++%32];f.o.position.set(x,y,z);f.o.material.color.set(c);f.t=0;f.s=s;}};};
const floorCopy=()=>parts.floorM||(parts.floorM=night.list.get(floor)[1].map(m=>{const k=m.clone();k.userData={};return melt(k,front2.floor);}));
/* while the visitor stands still on the island, the night and its shaders are prepared one by one, so the change starts at once */
let ready=null,still=0;const prepare=dt=>{if(calm||morph||!inRoom()||ready===true)return;still=pace<.05&&!room.busy()&&!room.ride?still+dt:0;if(still<1)return;
 if(!ready){if(!night||!day){const p=bod.parent.position.clone(),z=room.zoomNow(),f=room.face,d=dark,a=Object.assign({},air),c=cone.n,l=play.mood;setLook(!d);setLook(d);Object.assign(air,a);cone.n=c;play.mood=l;bod.parent.position.copy(p);last.copy(p);room.face=f;room.setZoom(z);}
  effects();const list=new Map(),take=o=>{const m=o.material;if(m&&!list.has(m))list.set(m,o);};[seaside,cosy,...Object.values(extra),fx,crew,outside,pod.g,brolly].forEach(g=>g.traverse(take));[day,night].forEach(s=>s.list.forEach(([v,m],o)=>{if(m&&v&&!list.has(m))list.set(m,o);}));list.set(floorCopy(),floor);[dayHero,nightHero].forEach(k=>hero(k).g.traverse(take));heroes[dark?dayHero:nightHero].g.visible=false;
  /* first with the lights of both worlds, then with the lights of the day only */
  const few=[hemi,sun,lamp,glow],many=[...few,...[...night.list.keys()].filter(l=>l.isPointLight&&l!==lamp&&l!==glow)];ready=[...list].map(a=>[...a,many]);if(dark){const own2=new Set();[seaside,cosy,...Object.values(extra),hero(dayHero).g].forEach(g=>g.traverse(o=>own2.add(o.material)));day.list.forEach(([v,m])=>{if(v)own2.add(m);});ready.push(...[...list].filter(([m])=>own2.has(m)).map(a=>[...a,few]));}return;}
 /* as many as fit in a few milliseconds, so nobody feels it */
 const t0=performance.now();do{const [m,o,lights]=ready.shift(),old=o.material;o.material=m;R.compile({fog:haze,environment:null,background:null,isScene:true,traverseVisible:f=>lights.forEach(f),traverse:f=>f(o)},cam);o.material=old;}while(ready.length&&performance.now()-t0<4);if(!ready.length)ready=true;};
/* each town house belongs to the tower nearest to it */
const townHomes=()=>{if(!parts.homes){const taken=new Set();parts.homes=new Map();for(let i=0;i<6;i++){const u=17.6+i*1.42,v=-17.9,x=(u+v)*SQ,z=(v-u)*SQ;let b=-1,d=1e9;parts.tops.forEach(([a,c],j)=>{const w=Math.hypot(a-x,c-z);if(!taken.has(j)&&w<d){d=w;b=j;}});taken.add(b);parts.homes.set(b,[x,z,1.4+(i%3)*.22]);}}};
/* everything to play with has a twin in the other world. While the world changes each pair flies from one place to the other, spins, and changes in the air */
const feedPets=()=>{const F=parts.feed;if(morph||dark||room.ride||F.t<7)return;const p=bod.parent.position;F.from=[(p.x-p.z)*SQ,(p.x+p.z)*SQ];F.t=0;F.fill=[1,1,1];F.go=true;room.face=Math.atan2((-7.5+2.9)*SQ-p.x,(2.9+7.5)*SQ-p.z);room.toast('Dinner time');};
const pairs=()=>parts.pairs||(parts.pairs=[['feed',parts.feed.g,play.tw.charge,2.6,GR],['camp',parts.camp.g,play.tw.dj,2.4,PK],['picnic',parts.picnic,play.tw.dance,3.2,YE],['cart',parts.cart,play.tw.arcade,4.6,'#b14dff'],['rack',parts.rack,play.tw.stand,2.2,CY],['board',parts.board,play.board,2.6,CY,[1.5,9],2.4],['boat',parts.boat,play.car,2.6,PK,[1,5.6],2.9],['sky',parts.skyB,play.tw.city,2.8,'#a77bff']].map(([id,a,b,lift,c,via,len])=>({id,a,b,lift,c,via:via&&toScene(...via),len:len||2.25})));
const isTwin=o=>o===play.tw.deck||pairs().some(q=>q.b===o);
const pairsOn=(M,back)=>{const at=o=>{o.updateWorldMatrix(true,false);return {p:o.position.clone(),r:o.rotation.y,s:o.scale.clone(),w:o.getWorldPosition(new THREE.Vector3())};};M.pairs=pairs().map(q=>{const x=Object.assign({t:-1,A:at(q.a),B:at(q.b),was:new THREE.Vector3(),yaw:0},q);q.a.visible=!back;q.b.visible=back;front2['t_'+q.id].M.value.set(0,0,1e3);return x;});play.tw.deck.visible=back;parts.camp.sparks.visible=false;parts.camp.notes.forEach(o=>{o.visible=false;});parts.camp.pool.visible=false;effects().tails.forEach(o=>{o.visible=false;});};
const pairsOff=M=>{(M.pairs||[]).forEach(x=>{[[x.a,x.A],[x.b,x.B]].forEach(([o,h])=>{o.position.copy(h.p);o.rotation.y=h.r;o.scale.copy(h.s);});x.a.visible=true;x.b.visible=!M.back;});play.tw.deck.position.y=0;play.tw.deck.visible=!M.back;parts.camp.pool.visible=true;effects().tails.forEach(o=>{o.visible=false;});};
const airAt=new THREE.Vector3(),airTo=new THREE.Vector3();
const pairsMove=(M,T,r,dt)=>{const e=effects(),back=!!M.back;M.pairs.forEach((x,i)=>{const from=back?x.B:x.A,to=back?x.A:x.B,one=back?x.b:x.a,two=back?x.a:x.b,U=front2['t_'+x.id].M.value;
  if(x.t<0){const go=back?T>1.7+i*.16:T>.95&&(r>far(from.w.x,from.w.z)-3.2||T>3)&&T-(M.lastPair||0)>.13;if(!go)return;x.t=0;M.lastPair=T;x.was.copy(from.w);e.pop(from.w.x,from.w.y+.9,from.w.z,3,x.c);}
  if(x.done)return;x.t+=dt;const k=Math.min(1,x.t/x.len),w=step01(k,.05,.95),y0=Math.max(from.w.y,-.9);airAt.copy(from.w).lerp(to.w,w);if(x.via){const z=4*w*(1-w);airAt.x+=(x.via.x-(from.w.x+to.w.x)/2)*z;airAt.z+=(x.via.z-(from.w.z+to.w.z)/2)*z;}airAt.y+=Math.sin(Math.min(1,k*1.02)*Math.PI)*(x.lift+Math.max(0,-Math.min(from.w.y,to.w.y))*.5);
  /* the first one shrinks and falls into cubes, the second one grows out of the flash */
  const put=(o,h,turn,s)=>{o.position.copy(o.parent.worldToLocal(airTo.copy(airAt)));o.rotation.y=h.r+turn;o.scale.copy(h.s).multiplyScalar(Math.max(.001,s));};
  one.visible=k<.6;if(one.visible)put(one,from,w*Math.PI*2,(1+Math.sin(Math.min(1,k/.36)*Math.PI)*.08)*(1-.72*step01(k,.34,.6)));
  two.visible=k>.42;if(two.visible)put(two,to,(w-1)*Math.PI*2,over((k-.42)/.36));
  if(back)U.set(0,-1,airAt.y-.4+4.6*step01(k,.42,.8));else if(k>.3)U.set(0,-1,airAt.y+4-4.4*step01(k,.32,.6));
  if(!x.mid&&k>.45){x.mid=true;e.pop(airAt.x,airAt.y+1,airAt.z,5.2,back?'#ffe08a':x.c);}
  const b=e.tails[i];b.visible=k>.05&&k<.95;airTo.copy(airAt).sub(x.was);if(airTo.x*airTo.x+airTo.z*airTo.z>1e-6)x.yaw=Math.atan2(airTo.x,airTo.z);x.was.copy(airAt);b.position.copy(airAt);b.position.y+=.35;b.rotation.y=x.yaw;b.material.color.set(back?'#ffcf5a':x.c);b.scale.set(1.5,1,.2+Math.sin(k*Math.PI)*4.6);
  if(k===1){x.done=true;b.visible=false;one.visible=false;two.position.copy(to.p);two.rotation.y=to.r;two.scale.copy(to.s);U.set(0,0,1e3);e.pop(to.w.x,Math.max(to.w.y,-.9)+.5,to.w.z,2.6,back?'#ffe08a':x.c);}});
 /* the landing deck comes out of the deep for the flying car, and goes back there */
 const d=play.tw.deck,k=back?1-step01(T,2.2,3.5):over(step01(T,2.9,4.2));d.visible=k>.01;d.position.y=(k-1)*12;};
/* the weather goes along: the last sky fades out, and every sky has its own city lights */
const skyOut=(a,k,T)=>{const S=parts.sky,g=(o,v)=>{o.visible=v>.01;if(o.visible)o.children.forEach(q=>{q.material.opacity=v*q.userData.k;});},one=(o,v,m)=>{o.visible=v>.01;o.material.opacity=v*m;},n=a.star*k;g(S.sun,a.dusk*k);g(S.moon,n);one(S.bow,a.wet*k,.8);one(S.rain,a.wet*Math.max(0,1-T*1.1),.5);S.rain.position.y=k>0?-T*13:0;one(S.stars,n,.95);one(S.flies,n,1);S.lamps.concat(S.float).forEach(o=>{o.visible=n>.01;if(n>.01)o.scale.setScalar(n);});};
const LIGHTS=[0,1,3,4],WEATHER=[0,1,0,2,3];
const startMorph=(cx,cz,dive)=>{if(morph||dark||!inRoom())return;if(room.ride)room.ride.off();room.pan=null;camHome();room.face=null;room.travelled=true;const P=bod.parent;
 if(calm){window.swapLook();P.position.set(landAt[0],0,landAt[1]);hello();return;}
 const from=P.position.clone(),turn=P.rotation.y,was={bg:haze.color.clone(),l:[hemi,sun].map(l=>[l.color.getHex(),l.groundColor&&l.groundColor.getHex(),l.intensity])},sky0={i:air.i,dusk:air.dusk,wet:air.wet,star:air.star};setLook(true);P.position.copy(from);last.copy(from);document.body.classList.remove('cy');
 /* now both worlds are there. Put the day clothes back on, and hide what the night adds until its moment comes */
 wave.value.set(cx,cz);edgeA.value.set('#00e5ff');edgeB.value.set('#ff2b99');pod.g.visible=false;morph={was,t:0,wait:4,worn:new Set(),dive,from,turn,ui:false,float:0,hits:{},cars:new Map(),pets:pets.map(()=>null),sky0};pairsOn(morph,false);
 seaside.visible=cosy.visible=true;mini.visible=false;Object.keys(isle).forEach(id=>{extra[id].visible=true;between(id,0,0);wear(spots[id],day);});[room.table,bean].forEach(o=>wear(o,day));signs.forEach(s=>s.draw());glowing.forEach((m,i)=>m.emissive.setHex(day.glow[i]));
 const M=morph,seen=o=>{const d=day.list.get(o);return !!d&&d[0];};M.roots=[...night.list].filter(([o,v])=>v[0]&&o.parent===scene&&!o.isLight&&!seen(o)).map(([o])=>o).filter(o=>o!==floor&&o!==wallB&&o!==wallL&&o.name!=='tower'&&!rug.includes(o)&&!Object.values(spots).includes(o)&&!isTwin(o));
 M.roots.forEach(o=>{o.visible=false;});rug.concat(wallB,wallL).forEach(o=>{o.visible=false;});M.tower=scene.children.find(o=>o.name==='tower');M.lights=[...night.list.keys()].filter(o=>o.isPointLight&&o!==lamp&&o!==glow).map(o=>[o,o.intensity]);
 floor.material=floorCopy();rings.forEach(r=>{r.visible=false;});heroes[nightHero].g.visible=false;hero(dayHero).g.visible=true;
 M.bg=was.bg.clone();M.fog=new THREE.Fog(M.bg.getHex(),40,110);scene.background=M.bg;scene.fog=M.fog;sunAt(false);sun.shadow.needsUpdate=true;
 const e=effects();fx.visible=true;{const c=new THREE.Color();e.list.forEach((b,i)=>{b.t=-1;e.bits.setColorAt(i,c.set([CY,PK,YE,'#8a5cff'][i%4]));});e.bits.instanceColor.needsUpdate=true;e.wall.material.color.set('#36d8ff');}e.trail.forEach(o=>{o.visible=false;});e.flash.forEach(f=>{f.t=9;f.o.material.opacity=0;});bots.forEach(q=>{q.g.visible=false;});parts.fly.forEach(c=>{c.p.visible=false;});if(parts.rain)parts.rain.visible=false;M.neon=outside.children.filter(o=>o!==parts.city&&o!==parts.rain&&!parts.fly.some(c=>c.p===o));M.neon.forEach(o=>{o.visible=false;});
 townHomes();
 room.ride={kind:'morph',at:from.clone(),off(){if(!inRoom()&&morph)endMorph();}};room.setZoom(1.5);};
const endMorph=()=>{const M=morph;if(!M)return;morph=null;pairsOff(M);pod.g.scale.setScalar(1);pod.g.position.set(0,0,0);room.ride=null;room.pan=null;if(!M.ui)window.swapLook(true);Object.values(front2).forEach(u=>{u.M.value.set(0,0,1e3);u.L.value=0;});
 wallB.scale.y=wallL.scale.y=1;wallB.position.y=wallL.position.y=2;rug.forEach(o=>o.scale.set(1,1,1));M.tower.position.y=-13.35;parts.tops.forEach(([x,z,top],i)=>parts.city.setMatrixAt(i,mx.makeTranslation(x,top-13,z)));parts.city.instanceMatrix.needsUpdate=true;M.lights.forEach(([l,i])=>{l.intensity=i;});parts.mix.value=1;
 M.neon.forEach(o=>{o.visible=true;});parts.fly.forEach(c=>{c.p.visible=true;c.p.scale.setScalar(1);c.p.rotation.z=0;});if(parts.rain){parts.rain.visible=true;parts.rain.material.opacity=.28;}parts.road.forEach(g=>{g.visible=true;});parts.town.scale.y=1;parts.town.visible=true;pets.forEach(q=>{q.g.visible=true;});
 bots.forEach((q,k)=>{q.g.visible=true;q.g.scale.setScalar(.92);q.g.position.y=0;[q.x,q.z]=botHome[k];q.to=null;q.rest=1+k;});fx.visible=brolly.visible=false;const p=bod.parent,land=M.back?dayLand:landAt;p.position.set(land[0],0,land[1]);podPose(0);p.rotation.y=Q;last.copy(p.position);bod.rotation.set(0,0,0);setLook(!M.back);if(!M.back)play.mood=LIGHTS[M.sky0.i];else{air.i=air.turn=WEATHER[M.mood0||0];}rings.forEach(r=>{r.visible=inRoom();});signs.forEach(s=>s.draw());if(inRoom())hello();};
const mx=new THREE.Matrix4(),mp=new THREE.Vector3(),mq=new THREE.Quaternion(),ms=new THREE.Vector3(),mc=new THREE.Color(),sky=['#9ccdec','#ffb08a','#7a2f86',NIGHT].map(c=>new THREE.Color(c)),was2=new THREE.Vector3();
const morphMove=(t,dt)=>{const M=morph,e=effects(),P=bod.parent;outside.visible=true;ticks.forEach(f=>f(t,dt));if(seaside.visible)dayTicks.forEach(f=>f(t));if(cosy.visible)lawnTicks.forEach(f=>f(t));scene.background=M.bg;scene.fog=M.fog;
 if(M.wait>0)M.wait--;else M.t+=Math.min(dt,.04);const T=M.t,s=Math.max(0,T-.85),r=4.6*s+.95*s*s*s,cx=wave.value.x,cz=wave.value.y;
 /* sky and light: a very short sunset, then the night */
 {const k=step01(T,.8,4.3),a=k*3,i=Math.min(2,a|0);M.bg.copy(i?sky[i]:M.was.bg).lerp(sky[i+1],a-i);M.fog.color.copy(M.bg);const d=cam.position.length();M.fog.near=d+16-8*k;M.fog.far=d+78-28*k;parts.mix.value=step01(T,.4,3);
  [hemi,sun].forEach((l,j)=>{const a=M.was.l[j],b=night.lamps[j];l.color.setHex(a[0]).lerp(mc.setHex(b[0]),k);if(l.groundColor)l.groundColor.setHex(a[1]).lerp(mc.setHex(b[1]),k);l.intensity=j?a[2]*(1-step01(T,1.2,3.4))+b[2]*step01(T,4.4,5.6):a[2]+(b[2]-a[2])*k;});M.lights.forEach(([l,i])=>{l.intensity=i*step01(T,2.9,5.2);});}
 front2.sea.M.value.set(1,0,-r);front2.sea.L.value=s?1:0;front2.floor.M.value.set(-1,0,r);floor.visible=s>0;skyOut(M.sky0,1-step01(T,.4,1.9),T);pairsMove(M,T,s?r:-9,dt);if(r>90)cosy.visible=false;if(r>150)seaside.visible=false;
 /* the wave itself */
 e.wall.visible=s>0&&r<70;e.wall.position.set(cx,(r<14?0:-1)+.9,cz);e.wall.scale.set(r,2.2,r);e.wall.material.opacity=.75*(1-step01(r,18,60));e.beam.position.x=cx;e.beam.position.z=cz;e.beam.scale.set(.2+step01(T,.4,.95)*1.1,1,.2+step01(T,.4,.95)*1.1);e.beam.material.opacity=M.dive?.42*step01(T,.35,.8)*(1-step01(T,1.1,1.9)):0;
 e.list.forEach((b,i)=>{if(b.t<0&&s>0&&r>far(b.x,b.z))b.t=0;if(b.t>=0)b.t+=dt;const k=b.t/1.15,q=b.t<0||k>1?0:Math.sin(k*Math.PI)*b.s;mx.compose(mp.set(b.x,k*(1.25-k)*b.h*2.4,b.z),mq.setFromAxisAngle(ms.set(.6,.7,.4).normalize(),b.t*7+i),ms.setScalar(Math.max(.0001,q)));e.bits.setMatrixAt(i,mx);});e.bits.instanceMatrix.needsUpdate=true;
 e.flash.forEach(f=>{f.t+=dt;const k=Math.min(1,f.t/.45);f.o.visible=k<1;f.o.scale.setScalar(f.s*(.9+k*1.4));f.o.material.opacity=.85*(1-k)*(1-k);});
 /* the booths lift off, fly to their place in the house and change on the way */
 Object.keys(isle).forEach((id,i)=>{const [cxx,czz,wx,wz]=isle[id],x=(wx+wz)*SQ,z=(wz-wx)*SQ;if(M.hits[id]===undefined&&s>0&&r>far(x,z)-4.2&&T-(M.lastHit||0)>.2)M.lastHit=M.hits[id]=T;const h=M.hits[id];if(h===undefined)return;const k=Math.min(1,(T-h)/2),w=step01(k,.16,.94);between(id,w,Math.sin(Math.min(1,k*1.04)*Math.PI)*2.7);
  front2[id].M.value.set(0,-1,k<.55?9:9-10.5*step01(k,.55,1));if(k>.42&&!M.worn.has(id)){M.worn.add(id);wear(spots[id],night);extra[id].visible=true;signs[room.S.findIndex(q=>q.id===id)].draw();if(id==='experience')glowing.forEach((m,j)=>m.emissive.setHex(night.glow[j]));e.pop((x+cxx)/2,3.6,(z+czz)/2,5,edge[id]);}if(k===1)extra[id].visible=false;});
 if(!M.worn.has('projects')&&r>far(.3,.3)){M.worn.add('projects');wear(room.table,night);signs[room.S.findIndex(q=>q.id==='projects')].draw();e.pop(.3,1.2,.3,3.4,CY);}
 if(!M.worn.has('bean')&&r>far(5.3,.2)){M.worn.add('bean');wear(bean,night);e.pop(5.3,.5,.2,1.4,'#8a5cff');}
 {const k=over((r-far(.3,.3))/6);rug.forEach(o=>{o.visible=k>0;o.scale.set(Math.max(.01,k),1,Math.max(.01,k));});}
 /* the house: its walls grow, then the lights switch on one by one */
 {const a=Math.max(.001,over(step01(T,3.9,5.1))),b=Math.max(.001,over(step01(T,4.1,5.3)));[[wallL,a],[wallB,b]].forEach(([o,k])=>{o.visible=k>.002;o.scale.y=k;o.position.y=-.3+2.3*k;});M.roots.forEach((o,i)=>{const a=5.2+i/M.roots.length*.85;o.visible=T>a&&(T>a+.22||Math.sin(T*70+i)>0);});}
 /* the tower under the house and the city around it come out of the deep */
 M.tower.position.y=-13.35-(1-step01(T,1.2,3.6))*30;
 parts.tops.forEach(([x,z,top],i)=>{const h=parts.homes.get(i),d=far(x,z);if(h){const j=(i*7%6)*.09,k=step01(T,3.35+j,5+j),g=over(k),w=(1.25+(3.3-1.25)*k)/3.3,H=h[2]*(1-g)+26*g;mx.compose(mp.set(h[0]+(x-h[0])*k,(-.5+(top-26+.5)*k)+H/2,h[1]+(z-h[1])*k),mq.setFromAxisAngle(Y1,Q*(1-k)),ms.set(w,T<3.3?.0001:H/26,w));}else mx.makeTranslation(x,top-13-(1-over((r-d+1)/(9+d*.35)))*38,z);parts.city.setMatrixAt(i,mx);});parts.city.instanceMatrix.needsUpdate=true;
 {const k=step01(T,3.2,4.7);front2.town.M.value.set(0,-1,T<3.2?50:5.5-7.5*k);parts.town.scale.y=1+k*1.2;if(T>3.3&&(M.lit||0)<6&&T>3.3+(M.lit||0)*.13){const h=[...parts.homes.values()][M.lit=M.lit||0];M.lit++;e.pop(h[0],1.4,h[1],5,M.lit%2?PK:CY);}parts.town.visible=k<1;M.neon.forEach((o,i)=>{const a=4.9+(i%6)*.14;o.visible=T>a&&(T>a+.25||Math.sin(T*60+i*2)>0);});}
 /* the cars leave the bridge and join the traffic between the towers */
 parts.fly.forEach((c,i)=>{const g=parts.road[i];if(!g){c.p.visible=T>5;return;}let a=M.cars.get(i);if(!a){g.getWorldPosition(mp);if(s>0&&r>far(mp.x,mp.z)-3){a={t:0,from:mp.clone(),was:mp.clone(),side:i%2?1:-1};M.cars.set(i,a);g.visible=false;e.pop(mp.x,mp.y+.4,mp.z,1.9,i%2?PK:CY);}else return;}
  a.t+=dt;c.p.visible=true;const k=Math.min(1,a.t/2.7),w=step01(k,.1,1),lane=mp.copy(c.p.position),ry=c.p.rotation.y;c.p.position.copy(a.from).lerp(lane,w);c.p.position.y+=Math.sin(Math.min(1,k*1.05)*Math.PI)*5.2;c.p.position.x+=Math.sin(k*Math.PI)*a.side*3;c.p.scale.setScalar(1+Math.sin(Math.min(1,k+.12)*Math.PI)*1.7);{const b=e.trail[i];b.visible=k>.04&&k<1;b.position.copy(c.p.position);b.rotation.y=c.p.rotation.y;b.scale.set(1,1,.2+Math.sin(k*Math.PI)*5);}if(k<1){was2.copy(c.p.position).sub(a.was);if(was2.lengthSq()>1e-6&&k>.03){const y=Math.atan2(was2.x,was2.z);a.y=a.y===undefined?y:a.y+Math.atan2(Math.sin(y-a.y),Math.cos(y-a.y))*Math.min(1,dt*7);}const y=a.y===undefined?ry:a.y;c.p.rotation.y=y+Math.atan2(Math.sin(ry-y),Math.cos(ry-y))*step01(k,.8,1);c.p.rotation.z=Math.sin(k*Math.PI)*a.side*.3;}else c.p.rotation.z=0;a.was.copy(c.p.position);});
 if(parts.rain){parts.rain.visible=T>5.4;parts.rain.material.opacity=.28*step01(T,5.4,6.6);}
 /* every pet becomes a small robot and floats into the house */
 pets.forEach((q,i)=>{const b=bots[i];let a=M.pets[i];if(!a){const x=(q.u+q.v)*SQ,z=(q.v-q.u)*SQ;if(s>0&&r>far(x,z)-.9){a=M.pets[i]={t:0,x,z,yaw:q.yaw+Q};q.g.visible=false;b.g.visible=true;e.pop(x,.6,z,1.5,[YE,CY,'#a77bff'][i]);}else return;}a.t+=dt;const k=step01(a.t,.45,2.5),[hx,hz]=botHome[i];b.x=a.x+(hx-a.x)*k;b.z=a.z+(hz-a.z)*k;b.yaw=a.yaw*(1-k)+Q*k+Math.max(0,1-a.t/.7)**2*9;b.sp=Math.sin(k*Math.PI)*1.6;b.g.scale.setScalar(.92*over(a.t/.4)*(1+Math.sin(k*Math.PI)*.35)+.001);b.g.position.y=Math.sin(k*Math.PI)*1.7+Math.max(0,Math.sin(Math.min(1,a.t/.45)*Math.PI))*.5;});botPose(t,dt);
 /* the visitor floats in a bubble, turns once and lands in the house in the other clothes */
 {const up=step01(T,.35,1.25),go=step01(T,2,5.4),dn=step01(T,5.6,6.5),y=(up*1.9+Math.sin(t*2.2)*.1*up+Math.sin(go*Math.PI)*.8)*(1-dn);M.float=up*(1-dn);P.position.set(M.from.x+(landAt[0]-M.from.x)*go,y,M.from.z+(landAt[1]-M.from.z)*go);const face=M.turn+Math.atan2(Math.sin(Q-M.turn),Math.cos(Q-M.turn))*up;P.rotation.y=face+step01(T,2.9,4.2)*Math.PI*4;
  if(T>3.5&&!M.worn.has('me')){M.worn.add('me');heroes[dayHero].g.visible=false;heroes[nightHero].g.visible=true;e.pop(P.position.x,y+.75,P.position.z,1.9,'#ffffff');}
  const b=e.bubble,k=over(step01(T,.35,.95));b.visible=k>0&&T<6.45;b.position.set(P.position.x,y+.76,P.position.z);b.scale.setScalar(Math.max(.01,k*(1.06+Math.sin(t*3)*.02)*(1+step01(T,6.25,6.45)*.35)));e.rim.quaternion.copy(cam.quaternion);if(T>6.4&&!M.burst){M.burst=true;e.pop(P.position.x,.8,P.position.z,1.7,CY);}
  room.ride.at.set(P.position.x*(1-up*.7),0,P.position.z*(1-up*.7));const wideOut=innerWidth<innerHeight*.8?2.75:1.86;room.setZoom(T<.7?1.5:T<5.4?wideOut:1.4);const look=step01(T,2.2,3.4)*(1-step01(T,4.5,5.6));room.pan=(room.pan||new THREE.Vector3()).set(.3*look,0,-4.4*look);last.copy(P.position);}
 if(T>3.3&&!M.ui){M.ui=true;window.swapLook(true);document.body.classList.add('cy');}
 rings.forEach((o,i)=>{o.visible=T>6+i*.09;});if(T>5.7){pod.g.visible=true;podPose(t);pod.g.scale.setScalar(Math.max(.001,over(step01(T,5.7,6.4))));pod.g.position.set(podAt[0]*(1-pod.g.scale.x),0,podAt[1]*(1-pod.g.scale.x));}nightDraw();if(T>=TOTAL||!inRoom())endMorph();};
/* night to day: the small sun wakes up, breaks its glass and climbs into the sky. Its light turns the city back into the island: the house opens, the booths fly out, the towers shrink to town houses, the cars land on the bridge and the robots become pets again */
/* the game center screen. Each game gets a slot in the list on the page when it is ready */
const arcadeAt=[8.78,-.22],arcade=document.querySelector('#arcade');let zoomWas=null;
const openArcade=()=>{if(arcade.open||zoomWas!==null)return;zoomWas=room.zoomNow();room.face=-Math.PI*.75;if(!calm)room.setZoom(.6);
 setTimeout(()=>{if(!inRoom()||!dark||morph){shutArcade();return;}arcade.showModal();if(!calm)snow();},calm?0:450);};
const shutArcade=()=>{if(arcade.open)arcade.close();if(zoomWas!==null){room.setZoom(zoomWas);zoomWas=null;}};
/* empty slots show noise, like a screen without a signal */
const snow=()=>{const list=[...arcade.querySelectorAll('canvas')].map(c=>[c,c.getContext('2d')]);let last=0;const go=now=>{if(!arcade.open)return;if(now-last>70){last=now;list.forEach(([c,q],i)=>{const col=[[0,229,255],[255,42,138],[252,238,10]][i%3],d=q.createImageData(c.width,c.height);for(let k=0;k<d.data.length;k+=4){const v=Math.random()*.55+(((k/4/c.width|0)+(now/40|0))%28<3?.25:0);d.data[k]=col[0]*v;d.data[k+1]=col[1]*v;d.data[k+2]=col[2]*v;d.data[k+3]=255;}q.putImageData(d,0,0);});}requestAnimationFrame(go);};requestAnimationFrame(go);};
arcade.addEventListener('close',shutArcade);arcade.addEventListener('keydown',e=>e.stopPropagation());arcade.addEventListener('click',e=>{if(e.target===arcade||e.target.closest('.out'))shutArcade();});addEventListener('hashchange',shutArcade);
/* things to do in the night house */
room.isNight=()=>dark&&!morph;
const carAt=[10.2,3.6],djAt=[4.3,4.3],boardAt=[3.6,8.9],chargeAt=[-4.5,8.5],cityAt=[8.7,-5.2],bodyFrom=new THREE.Vector3();
const MOODS=[{n:'Neon night',c:'#00e5ff',tint:'#ffffff',bg:NIGHT,wet:.28},{n:'Pink city',c:'#ff2a8a',tint:'#ff8fd0',bg:'#220a2c',wet:.12,p:['#ff2a8a','#ff7ac8','#b04dff','#ff5e7a']},{n:'Green city',c:'#4dff9d',tint:'#8dffb8',bg:'#04180f',wet:.28,p:['#4dff9d','#b4ff4d','#00ffa6','#4dffe0']},{n:'Thunderstorm',c:'#8fb4ff',tint:'#8fa8ff',bg:'#0c1130',wet:.75,p:['#8fb4ff','#5f7dff','#cfe0ff','#7fa0ff']},{n:'Fireworks',c:'#fcee0a',tint:'#ffffff',bg:NIGHT,wet:0}];
const things=p=>{const all=[],near=(id,at,max,label,run)=>{const d=Math.hypot(p.x-at[0],p.z-at[1]);if(d<max)all.push({id,d,label,run});};
 if(play.glide)all.push({id:'board off',d:4,label:'Get off the <b>hoverboard</b>',run:dropBoard});else near('board',boardAt,1.6,'Ride the <b>hoverboard</b>',takeBoard);
 if(!calm)near('car',carAt,1.7,'Drive the <b>flying car</b>',rideCar);near('dj',djAt,1.4,'Be the <b>DJ</b>',startDj);if(!calm)near('charge',chargeAt,1.9,'Give the robots a <b>battery</b>',feedBots);near('city'+play.mood,cityAt,1.6,'Change the <b>city lights</b>',nextMood);return all;};

/* the flying car: a trip around the city, the arrow keys move it a little */
const TRIP=27,fly={on:false,t:0,k:0,sx:0,sy:0,yaw:Math.PI/2,roll:0,cam:new THREE.Vector3(),q:new THREE.Quaternion(),pos:new THREE.Vector3(),dir:new THREE.Vector3(1,0,0),look:new THREE.Vector3()},seat=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
const rideCar=()=>{if(morph||room.ride||!dark||calm)return;if(play.glide)dropBoard();room.face=null;bodyFrom.copy(bod.parent.position);Object.assign(fly,{on:true,t:0,sx:0,sy:0,yaw:Math.PI/2,roll:0,fresh:true});
 room.ride={kind:'car',keep:true,steer:[0,0],leave:'Get out of the <b>flying car</b>',at:new THREE.Vector3(11,0,3.6),off:stopCar,pose(h,p,dt,t){const k=Math.min(1,fly.t/.9);h.legs.forEach(l=>{l.rotation.x=-1.4*k;});h.arms.forEach((a,i)=>{a.rotation.set(-1.15*k,0,(i?-1:1)*.12);});h.head.rotation.set(0,fly.sx*-.25,0);}};
 if(!matchMedia('(pointer:coarse)').matches)room.toast('Hold on, you can steer with the arrow keys');};
const stopCar=()=>{room.ride=null;fly.on=false;const c=play.car,p=bod.parent;c.position.set(12.9,.35,3.6);c.rotation.set(0,Math.PI/2,0);play.boost.visible=false;p.position.set(carAt[0],0,carAt[1]);p.rotation.set(0,-Math.PI*.75,0);room.face=-Math.PI*.75;bod.rotation.set(0,0,0);last.copy(p.position);};
const carMove=(t,dt)=>{const c=play.car,p=bod.parent;
 if(!fly.on){c.position.y=.35+Math.sin(t*1.6)*.05;}
 else{fly.t+=dt;const T=fly.t,k=Math.max(0,Math.min(1,(T-1.2)/TRIP)),w=.1,s=(k<w?k*k/(2*w):k>1-w?1-w-(1-k)*(1-k)/(2*w):k-w/2)/(1-w),env=Math.min(1,k*9,(1-k)*9),[ix,iy]=room.ride.steer;
  play.way.getPointAt(Math.min(1,s),fly.pos);play.way.getTangentAt(Math.min(.9999,s),fly.dir);fly.sx+=(ix-fly.sx)*Math.min(1,dt*2.2);fly.sy+=(iy-fly.sy)*Math.min(1,dt*2.2);
  c.position.copy(fly.pos);c.position.x-=fly.dir.z*fly.sx*2.6*env;c.position.z+=fly.dir.x*fly.sx*2.6*env;c.position.y+=fly.sy*2.2*env+Math.sin(t*1.6)*.05;
  const want=k>.965||k<=0?Math.PI/2:Math.atan2(fly.dir.x,fly.dir.z),turn=Math.atan2(Math.sin(want-fly.yaw),Math.cos(want-fly.yaw)),step=turn*Math.min(1,dt*3.2);fly.yaw+=step;fly.roll+=((-step/Math.max(dt,.001))*.32+fly.sx*.35*env-fly.roll)*Math.min(1,dt*4);c.rotation.set(-Math.asin(Math.max(-1,Math.min(1,fly.dir.y)))*env,fly.yaw,Math.max(-.7,Math.min(.7,fly.roll)));
  play.boost.visible=k>0&&k<1;play.boost.scale.z=1;play.boost.children.forEach((o,i)=>{const z=.35+.75*env+Math.sin(t*31+i*2)*.08;o.scale.set(1,z,1);o.position.z=-.72-z/2;});
  /* the driver hops in, then belongs to the car */
  seat.set(0,-.02,-.03).multiplyScalar(1.9).applyQuaternion(c.quaternion).add(c.position);if(T<.9){const a=soften(T/.9);p.position.lerpVectors(bodyFrom,seat,a);p.position.y+=Math.sin(a*Math.PI)*1.1;p.rotation.set(0,p.rotation.y+Math.atan2(Math.sin(Math.PI/2-p.rotation.y),Math.cos(Math.PI/2-p.rotation.y))*Math.min(1,dt*8),0);}else{p.position.copy(seat);p.quaternion.copy(c.quaternion);}last.copy(p.position);
  if(k>0&&k<.975){const back=mp.set(Math.sin(fly.yaw),0,Math.cos(fly.yaw));fly.look.copy(c.position).addScaledVector(back,3.2);fly.look.y+=.7;const e=was2.copy(c.position).addScaledVector(back,-6.4);e.y+=2.5;if(fly.fresh){fly.cam.copy(e);fly.fresh=false;}else fly.cam.lerp(e,1-Math.exp(-dt*5));mx.lookAt(fly.cam,fly.look,UP);fly.q.setFromRotationMatrix(mx);}
  if(k>=1){stopCar();room.toast('Welcome back');}}
 /* the camera follows the car, and comes back softly */
 const kk=fly.on?Math.max(0,Math.min(1,(fly.t-1.2)/TRIP)):0,go=fly.on&&kk>0&&kk<.975;fly.k=Math.max(0,Math.min(1,fly.k+(go?dt:-dt)/1.3));
 if(fly.k>0){const e=soften(fly.k);cam.position.lerp(fly.cam,e);cam.quaternion.slerp(fly.q,e);cam.fov=38+22*e;cam.updateProjectionMatrix();cam.updateMatrixWorld();scene.fog.near+=(9-scene.fog.near)*e;scene.fog.far+=(46-scene.fog.far)*e;}
 else if(cam.fov!==38){cam.fov=38;cam.updateProjectionMatrix();}};

/* the hoverboard: faster than walking, with a trail of light */
const takeBoard=()=>{if(room.ride||morph||!dark)return;play.glide=true;play.lean=0;play.turn=bod.parent.rotation.y;room.speed=7.4;room.toast('Glide around, the hoverboard is faster than walking');};
const dropBoard=()=>{play.glide=false;room.speed=0;bod.rotation.z=0;const h=heroes[nightHero];if(h)h.g.rotation.y=0;play.board.position.set(3.6,.45,10);play.board.rotation.set(0,Q,0);};
const glidePose=(h,t,dt)=>{if(!play.glide)return;const p=bod.parent,r=p.rotation.y,d=Math.atan2(Math.sin(r-play.turn),Math.cos(r-play.turn));play.turn=r;play.lean+=(Math.max(-.4,Math.min(.4,-d/Math.max(dt,.001)*.06))-play.lean)*Math.min(1,dt*7);bod.position.y=.3+Math.sin(t*2.4)*.03;bod.rotation.set(pace*.1,0,play.lean);h.g.rotation.y=1.15;
 h.legs[0].rotation.set(0,0,-.32);h.legs[1].rotation.set(0,0,.32);h.arms[0].rotation.set(0,0,-.95-Math.sin(t*2)*.08);h.arms[1].rotation.set(0,0,.95+Math.sin(t*2)*.08);h.head.rotation.set(0,-.9,0);
 play.board.position.set(p.position.x,.24+Math.sin(t*2.4)*.03,p.position.z);play.board.rotation.set(0,r,play.lean);};
const tailMove=()=>{const {N,t,pos,pts}=play.tail,p=bod.parent.position;if(play.glide&&pace>.2){const a=pts[0];if(!a||Math.hypot(a[0]-p.x,a[1]-p.z)>.13)pts.unshift([p.x,p.z]);if(pts.length>N)pts.length=N;}else pts.pop();
 for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,w=.2*(1-i/N);pos.set([pts[i][0]-dz/l*w,.1,pts[i][1]+dx/l*w,pts[i][0]+dz/l*w,.1,pts[i][1]-dx/l*w],i*6);}t.attributes.position.needsUpdate=true;t.setDrawRange(0,Math.max(0,pts.length-1)*6);};

/* the DJ booth plays real sound: four loops and four effects, all made here */
const djBox=document.querySelector('#dj'),djKeys=[...djBox.querySelectorAll('button')],dj={on:false,beat:0,loops:[true,false,false,false]};
const STEP=60/118/4,note=n=>440*2**((n-69)/12),CHORDS=[[57,60,64],[53,57,60],[55,60,64],[55,59,62]],ROOTS=[33,29,36,31];
const voice=(type,f,t,len,v,cut,to)=>{const a=dj.ac,o=a.createOscillator(),g=a.createGain(),l=a.createBiquadFilter();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+len*.8);l.type='lowpass';l.frequency.value=cut||18000;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+len);o.connect(l);l.connect(g);g.connect(dj.out);o.start(t);o.stop(t+len+.02);};
const hiss=(kind,f,t,len,v,to)=>{const a=dj.ac,s=a.createBufferSource(),l=a.createBiquadFilter(),g=a.createGain();s.buffer=dj.noise;l.type=kind;l.frequency.setValueAtTime(f,t);if(to)l.frequency.exponentialRampToValueAtTime(to,t+len);l.Q.value=kind==='bandpass'?1.4:.7;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+len);s.connect(l);l.connect(g);g.connect(dj.out);s.start(t,Math.random()*.4);s.stop(t+len+.02);};
const djStep=(n,t)=>{const s=n%16,b=(n/16|0)%4,[d,ba,ch,me]=dj.loops;
 if(d){if(s%4===0)voice('sine',150,t,.3,.85,0,44);if(s%4===2)hiss('highpass',7500,t,.07,.2);else if(s%2)hiss('highpass',9000,t,.03,.07);if(s===4||s===12)hiss('bandpass',1700,t,.16,.5);}
 if(ba&&s%4!==0)voice('sawtooth',note(ROOTS[b]+(s===7||s===15?12:0)),t,.17,.3,420);
 if(ch&&[0,3,6,10,12].includes(s))CHORDS[b].forEach(k=>{voice('sawtooth',note(k+12),t,.26,.055,1700);voice('triangle',note(k),t,.3,.09,2400);});
 if(me&&s%2===0){const k=CHORDS[b][[0,2,1,2,0,1,2,1][s/2]]+(s===6||s===14?24:12);voice('square',note(k),t,.18,.06,2600);voice('square',note(k),t+STEP*3,.14,.022,1900);}};
const djHit=[()=>{const t=dj.ac.currentTime;[0,.012,.026].forEach(d=>hiss('bandpass',1600,t+d,.18,.45));},()=>voice('sawtooth',1900,dj.ac.currentTime,.4,.18,6000,110),()=>{const t=dj.ac.currentTime;voice('sine',120,t,1.4,.9,0,28);hiss('lowpass',6000,t,1.3,.35,120);},()=>{const t=dj.ac.currentTime;hiss('bandpass',700,t,.12,.7,3000);hiss('bandpass',2800,t+.12,.16,.6,500);}];
const djPress=i=>{if(!dj.on)return;const b=djKeys[i];if(i<4){dj.loops[i]=!dj.loops[i];b.classList.toggle('on',dj.loops[i]);b.setAttribute('aria-pressed',dj.loops[i]);}else{djHit[i-4]();b.classList.add('on');setTimeout(()=>b.classList.remove('on'),160);}dj.push=1;dj.hand=i%4<2?0:1;};
const startDj=()=>{if(room.ride||morph||!dark)return;if(play.glide)dropBoard();
 try{if(!dj.ac){const a=dj.ac=new (window.AudioContext||window.webkitAudioContext)(),n=dj.noise=a.createBuffer(1,a.sampleRate,a.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const c=a.createDynamicsCompressor();dj.out=a.createGain();dj.an=a.createAnalyser();dj.an.fftSize=128;dj.an.smoothingTimeConstant=.72;dj.data=new Uint8Array(64);dj.out.connect(c);c.connect(dj.an);dj.an.connect(a.destination);}}catch(e){return;}
 clearTimeout(dj.bye);dj.ac.resume();const a=dj.ac,g=dj.out.gain;g.cancelScheduledValues(a.currentTime);g.setValueAtTime(0,a.currentTime);g.linearRampToValueAtTime(.55,a.currentTime+.08);
 Object.assign(dj,{on:true,n:0,t0:a.currentTime+.1,beat:0,push:0,hand:0,loops:[true,false,false,false]});djKeys.forEach((b,i)=>{b.classList.toggle('on',i===0);if(i<4)b.setAttribute('aria-pressed',i===0);});djBox.hidden=false;
 dj.run=setInterval(()=>{while(dj.t0+dj.n*STEP<a.currentTime+.13){const t=dj.t0+dj.n*STEP;if(t>a.currentTime-.02)djStep(dj.n,Math.max(t,a.currentTime));dj.n++;}},25);
 dj.zoom=room.zoomNow();room.setZoom(1.15);room.face=null;room.ride={kind:'dj',keep:true,leave:'Leave the <b>DJ booth</b>',at:new THREE.Vector3(8.6,0,8.6),off:stopDj,pose(h,at,dt,t){const p=bod.parent,k=Math.min(1,dt*7),b=dj.beat*Math.PI;p.position.x+=(djAt[0]-p.position.x)*k;p.position.z+=(djAt[1]-p.position.z)*k;p.position.y=0;p.rotation.y+=Math.atan2(Math.sin(Q-p.rotation.y),Math.cos(Q-p.rotation.y))*k;dj.push=Math.max(0,dj.push-dt*3);
  h.arms.forEach((a,i)=>{a.rotation.set(-1.05+Math.sin(b+i*2)*.12-(dj.hand===i?dj.push*.5:0),0,(i?1:-1)*.22);});h.legs.forEach((l,i)=>{l.rotation.set(0,0,(i?1:-1)*.08);});bod.position.y=Math.abs(Math.sin(b))*.05;h.head.rotation.set(Math.abs(Math.sin(b))*.2,Math.sin(b/4)*.3,0);}};
 room.toast(matchMedia('(pointer:coarse)').matches?'Tap the pads to mix your own beat':'Press 1 to 8 to mix your own beat');};
const stopDj=()=>{room.ride=null;if(!dj.on)return;dj.on=false;clearInterval(dj.run);djBox.hidden=true;const a=dj.ac;dj.out.gain.cancelScheduledValues(a.currentTime);dj.out.gain.setValueAtTime(dj.out.gain.value,a.currentTime);dj.out.gain.linearRampToValueAtTime(0,a.currentTime+.25);dj.bye=setTimeout(()=>{if(!dj.on)a.suspend();},400);if(!morph)room.setZoom(dj.zoom||1.7);};
djKeys.forEach((b,i)=>{b.addEventListener('pointerdown',e=>{e.preventDefault();djPress(i);});b.addEventListener('click',e=>{if(!e.detail)djPress(i);});});
addEventListener('keydown',e=>{if(!dj.on||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const i='12345678'.indexOf(e.key);if(i>=0&&e.key.length===1){e.preventDefault();djPress(i);}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&dj.on)stopDj();});
const tint3=new THREE.Color();let barAt=-1;
const djLook=(t,dt)=>{const o=play.tiles,b=dj.beat=dj.on?Math.max(0,(dj.ac.currentTime-dj.t0)/(STEP*4)):0,pulse=1-(b%1);if(dj.on)dj.an.getByteFrequencyData(dj.data);const low=dj.on?(dj.data[1]+dj.data[2])/510:0;
 for(let i=0;i<36;i++){const x=i%6,z=i/6|0;if(!dj.on)tint3.setHSL(.62+.12*Math.sin(t*.4+x*.5+z*.4),.85,.09+.05*Math.sin(t*1.3+x*.8+z*.6));else{const f=(b/8|0)%4,n=b|0,hit=f===0?(x+z+n)%2:f===1?((Math.max(Math.abs(x-2.5),Math.abs(z-2.5))+n)%3|0)===0:f===2?(x+n)%3===0:((x*7+z*13+n*5)%4)<2;tint3.setHSL((n*.13+(x+z)*.05)%1,1,hit?.28+.3*pulse:.07);}o.setColorAt(i,tint3);}o.instanceColor.needsUpdate=true;
 play.disc.forEach((r,i)=>{r.rotation.y-=dt*(dj.on?3.4:.5)*(dj.push&&dj.hand===i?-1.6:1);});play.cone.forEach((c,i)=>{const s=1+low*(i%2?.1:.16);c.scale.set(s,s,1+low*.6);});
 const k=t*18|0;if(k!==barAt){barAt=k;const {q,m}=play.bars;q.fillStyle='#080a1c';q.fillRect(0,0,104,34);for(let i=0;i<13;i++){const v=dj.on?dj.data[1+i*2]/255:.16+.1*Math.sin(t*1.7+i*.7),n=Math.max(1,Math.round(v*8));for(let j=0;j<n;j++){q.fillStyle=j>5?PK:j>3?YE:CY;q.fillRect(i*8+1,30-j*4,6,3);}}m.needsUpdate=true;}};

/* the robots have work now: they dance while music plays, and charge when they are tired */
const danceAt=[[7.1,8.6],[8.8,7.2],[8.7,8.9]],dockAt=[[-5.7,7.4],[-5.7,8.5],[-5.7,9.6]];
const botDuty=(q,dt)=>{const d=dj.on?'dance':q.power<.12||(q.duty==='charge'&&q.power<1)?'charge':null,at=d&&(d==='dance'?danceAt:dockAt)[q.k];if(d!==q.duty||(d&&!q.to&&Math.hypot(q.x-at[0],q.z-at[1])>.4)){q.duty=d;q.way=null;q.to=null;if(d){q.way=room.plan({x:q.x,z:q.z},{x:at[0],z:at[1]});q.to=q.way.shift();}}
 q.nap=q.duty==='charge'&&!q.to;q.power=q.nap?Math.min(1,q.power+dt/11):Math.max(0,q.power-dt/90);};
const botParty=(t,dt)=>{bots.forEach(q=>{if(q.duty==='dance'&&!q.to){const b=dj.beat*Math.PI,s=(dj.beat/2+q.k*2)%8;q.b.position.y+=Math.abs(Math.sin(b))*.2;q.g.rotation.y+=Math.sin(b/2+q.k)*.55+(s<1?s*Math.PI*2:0);q.q.rotation.z+=Math.sin(b/2)*.22;q.E.visible=false;q.H.visible=true;}
  if(q.nap&&!q.happy){q.E.scale.y=.08;q.E.position.y=.184;q.q.rotation.set(.2,0,.05);}play.level[q.k].scale.y=Math.max(.02,q.power);});
 play.cells.forEach((c,i)=>{if(c.t>1){return;}c.t=Math.min(1.01,c.t+dt/.8);const q=bots[i],k=Math.max(0,Math.min(1,c.t));c.o.position.set(c.x+(q.x-c.x)*k,.9+Math.sin(k*Math.PI)*1.5-.3*k,c.z+(q.z-c.z)*k);c.o.rotation.set(t*9,0,t*7);c.o.scale.setScalar(k<1?1:.001);if(c.t>1){q.power=1;q.happy=3;}});};
const feedBots=()=>{if(morph||!dark)return;const p=bod.parent.position;room.face=Math.atan2(-6-p.x,8.5-p.z);play.cells.forEach((c,i)=>{if(c.t>1)Object.assign(c,{t:-i*.25,x:p.x,z:p.z});});};

/* the switch by the right wall gives the city another mood */
let neon=null;const nextMood=()=>{play.mood=(play.mood+1)%MOODS.length;play.press=1;room.toast('City lights, '+MOODS[play.mood].n);};
const moodMove=(t,dt)=>{const m=MOODS[play.mood],k=Math.min(1,dt*2.2);if(!neon)neon=outside.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&o.material.isMeshBasicMaterial&&!o.material.map).map((o,i)=>({m:o.material,c:o.material.color.clone(),i}));
 neon.forEach(n=>n.m.color.lerp(m.p?tint3.set(m.p[n.i%4]):n.c,k));play.side.color.lerp(tint3.set(m.tint),k);play.view.color.lerp(tint3.set(m.c),k);
 play.press=Math.max(0,(play.press||0)-dt*3);play.keys.forEach((o,i)=>{const on=i===play.mood;o.position.y=on?.035:.06;o.scale.setScalar(on?1.12+Math.sin(t*5)*.05:.85);});
 let flash=0;if(play.mood===3&&!calm){play.bolt=(play.bolt===undefined?2:play.bolt)-dt;if(play.bolt<0)play.bolt=3+Math.random()*5;const b=play.bolt;flash=b<.5?(b>.38?1:b>.3?.15:b>.18?.8:b*2):0;}
 play.sky=play.sky||new THREE.Color(NIGHT);play.sky.lerp(tint3.set(m.bg),k);play.bg.copy(play.sky).lerp(tint3.set('#6f86d8'),flash*.55);scene.fog.color.copy(play.bg);hemi.intensity=.5+flash*1.1;
 if(parts.rain){parts.rain.visible=true;parts.rain.material.opacity+=(m.wet-parts.rain.material.opacity)*k;}
 if(play.mood===4&&!calm){play.nextFire-=dt;if(play.nextFire<0){const f=play.fire.find(f=>f.t>2);play.nextFire=.35+Math.random()*.6;if(f){const a=Math.random(),r=Math.random();f.at=a<.38?[-12-r*3,4+Math.random()*4,-7+Math.random()*17]:a<.76?[-7+Math.random()*17,4+Math.random()*4,-12-r*3]:a<.88?[16+r*3,1+Math.random()*2,-5+Math.random()*12]:[-5+Math.random()*12,1+Math.random()*2,16+r*3];f.t=0;f.o.material.color.set([CY,PK,YE,GR,'#ff8a3d','#b98bff'][Math.random()*6|0]);}}}
 play.fire.forEach(f=>{if(f.t>2)return;f.t+=dt;const r=3.4*(1-Math.exp(-f.t*2.6)),g=f.t*f.t*.9;f.d.forEach(([x,y,z,s],i)=>{f.p[i*3]=f.at[0]+x*r*s;f.p[i*3+1]=f.at[1]+y*r*s-g;f.p[i*3+2]=f.at[2]+z*r*s;});f.o.geometry.attributes.position.needsUpdate=true;f.o.material.opacity=f.t>2?0:Math.min(1,(2-f.t)*.9);});};
const heliMove=(t,dt)=>{const at=(h,u,v,y,yaw,tilt)=>{h.g.position.set(2+(u+v)*SQ,y,2+(v-u)*SQ);h.g.rotation.set(tilt,yaw,0,'YXZ');h.r.rotation.y+=dt*24;h.k.rotation.x+=dt*30;h.l.rotation.z=Math.sin(t*.7)*.25;h.l.visible=fly.k===0;},[a,b]=play.heli,w=t*.17,du=-Math.sin(w)*25,dv=Math.cos(w)*18;at(a,Math.cos(w)*25,Math.sin(w)*18,3.2-Math.sin(w)*5.2+Math.sin(t*.9)*.3,Math.atan2(du+dv,dv-du),.12);
 const s=(t*5.5+30)%150-60;b.g.visible=s<62;at(b,s,-10,8.5+Math.sin(t*.8)*.3,Math.PI*.75,.18);};
/* everything above, once per frame. On the page view only the calm parts move */
const nightlife=(t,dt)=>{if(!play.car)return;if(play.glide&&!inRoom())dropBoard();if(!calm||dj.on)djLook(t,dt);if(!inRoom()){carMove(t,dt);return;}moodMove(t,dt);if(calm)return;heliMove(t,dt);carMove(t,dt);tailMove();if(!play.glide)play.board.position.y=.45+Math.sin(t*1.8)*.05;};
/* one camera helper for the boat and the surfboard: it glides over to the ride and back again */
const chase=(o,go,dt,wide)=>{o.k=Math.max(0,Math.min(1,o.k+(go?dt/1.6:-dt/1.4)));if(!o.k)return;const e=soften(o.k);cam.position.lerp(o.cam,e);cam.quaternion.slerp(o.q,e);cam.fov=38+wide*e;cam.updateProjectionMatrix();cam.updateMatrixWorld();haze.near+=(34-haze.near)*e;haze.far+=(135-haze.far)*e;};
const turnTo=(p,yaw,k)=>{p.rotation.set(0,p.rotation.y+Math.atan2(Math.sin(yaw-p.rotation.y),Math.cos(yaw-p.rotation.y))*Math.min(1,k),0);};

/* the sky switch */
const SKIES=[{n:'Sunny day',bg:'#9ccdec',h:'#ffffff',g:'#ffffff',s:'#ffffff',w:'#ffffff',hi:1,si:1},{n:'Sunset',bg:'#ffbd9c',h:'#ffe0d6',g:'#eab9bd',s:'#ffb27e',w:'#fbbfb4',hi:.96,si:1.15,dusk:1},{n:'Rain and rainbow',bg:'#b3cddb',h:'#e6eef2',g:'#e0e8ea',s:'#f3f0e4',w:'#cfdadd',hi:.95,si:.62,wet:1},{n:'Starry night',bg:'#1d2a58',h:'#8ea3ee',g:'#7d86c4',s:'#a9bdff',w:'#5468aa',hi:.72,si:.42,star:1}];
const day1=()=>({bg:new THREE.Color('#9ccdec'),h:new THREE.Color('#ffffff'),g:new THREE.Color('#ffffff'),s:new THREE.Color('#ffffff'),w:new THREE.Color('#ffffff'),hi:1,si:1,dusk:0,wet:0,star:0}),air=Object.assign({i:0,turn:0},day1()),lampWas=[lamp.position.clone(),lamp.distance],lampEve=new THREE.Vector3(0,4.2,1.5),glowWas=[glow.position.clone(),glow.distance];
const nextSky=()=>{if(morph||dark||room.ride)return;air.i=(air.i+1)%SKIES.length;air.turn+=1;room.face=Math.atan2((12+1.1)*SQ-bod.parent.position.x,(1.1-12)*SQ-bod.parent.position.z);if(SKIES[air.i].wet)makePod();room.toast(SKIES[air.i].n);};
/* back to a sunny day, for example before the world changes */
const skyHome=()=>{Object.assign(air,{i:0,turn:0},day1());if(day)day.bg.set('#9ccdec');haze.color.set('#9ccdec');lamp.position.copy(lampWas[0]);lamp.distance=lampWas[1];glow.position.copy(glowWas[0]);glow.distance=glowWas[1];brolly.visible=false;const S=parts.sky;if(S)[S.sun,S.moon,S.bow,S.rain,S.stars,S.flies,parts.camp.sparks,...S.lamps,...S.float,...S.rise].forEach(o=>{o.visible=false;});};
const skyMove=(t,dt)=>{const s=SKIES[inRoom()?air.i:0],k=1-Math.exp(-dt*(inRoom()?2.3:6)),S=parts.sky;['bg','h','g','s','w'].forEach(n=>air[n].lerp(tint3.set(s[n]),k));['hi','si','dusk','wet','star'].forEach(n=>{air[n]+=((s[n]||0)-air[n])*k;if(air[n]<.004)air[n]=0;});
 scene.background.copy(air.bg);haze.color.copy(air.bg);const [H,N,L]=day.lamps;hemi.color.setHex(H[0]).multiply(air.h);hemi.groundColor.setHex(H[1]).multiply(air.g);hemi.intensity=H[2]*air.hi;sun.color.setHex(N[0]).multiply(air.s);sun.intensity=N[2]*air.si;lamp.position.lerpVectors(lampWas[0],lampEve,air.star);lamp.distance=lampWas[1]+15*air.star;lamp.intensity=L[2]+(1.05-L[2])*air.star;
 [parts.water,parts.ripple,parts.wake.o,parts.wave.w,parts.wave.spray].forEach(o=>o.material.color.copy(air.w));parts.foam.forEach(m=>m.color.copy(air.w));parts.panes.emissive.set('#ffb648').multiplyScalar(air.star*.95+air.dusk*.3);
 const hand=-air.turn*Math.PI/2;parts.hand.rotation.z+=(hand-parts.hand.rotation.z)*Math.min(1,dt*7);
 const show=(g,a)=>{g.visible=a>.01;if(g.visible)g.children.forEach(o=>{o.material.opacity=a*o.userData.k;});};show(S.sun,air.dusk);show(S.moon,air.star);S.bow.visible=air.wet>.01;S.bow.material.opacity=.8*air.wet;
 S.stars.visible=S.flies.visible=air.star>.01;S.stars.material.opacity=air.star*.95;S.flies.material.opacity=air.star;const on=soften((air.star-.25)/.6),lit=on>.01;S.lamps.concat(S.float).forEach(g=>{g.visible=lit;});S.lamps.forEach(g=>g.scale.setScalar(Math.max(.001,on)));
 S.rain.visible=air.wet>.01&&!calm;S.rain.material.opacity=.5*air.wet;
 if(S.rain.visible){const p=S.rain.geometry.attributes.position;S.drops.forEach((d,i)=>{d[1]-=d[3]*dt;if(d[1]<-1.9)d[1]+=18;p.setXYZ(i*2,d[0],d[1],d[2]);p.setXYZ(i*2+1,d[0]+.03,d[1]+.5,d[2]);});p.needsUpdate=true;}
 S.rise.forEach((g,i)=>{g.visible=lit;if(!lit)return;const [x,z,o]=g.userData.at,c=(o+(calm?0:t*.022))%1;g.position.set(x+Math.sin(t*.3+i)*.8,-1.4+c*26,z);g.scale.setScalar(Math.max(.001,on*Math.min(1,c*9,(1-c)*6)));});
 if(lit){S.float.forEach((g,i)=>{g.position.y=-1.9+Math.sin(t*1.1+i)*.04;g.rotation.y=Math.sin(t*.3+i)*.4;g.scale.setScalar(on);});const p=S.flies.geometry.attributes.position;S.flyAt.forEach(([x,y,z,o],i)=>p.setXYZ(i,x+Math.sin(t*.5+o)*1.1,y+Math.sin(t*.9+o*2)*.35,z+Math.cos(t*.43+o)*1.1));p.needsUpdate=true;}
 /* in the rain the visitor opens an umbrella */
 brolly.visible=air.wet>.3&&inRoom()&&!room.ride;if(brolly.visible){const o=soften((air.wet-.3)/.5);brolly.position.set(.3,1.02,.04);brolly.rotation.set(0,0,-.1+Math.sin(t*1.6)*.03);brolly.children.forEach(q=>{if(q.userData.cloth)q.scale.set(Math.max(.05,o),1,Math.max(.05,o));});}};

/* surfing: out to the open sea, along two big waves, and back to the beach */
const SWELL=37,line=new THREE.CatmullRomCurve3([[3.1,17.4],[4.4,20.6],[11,25.5],[21,30.5],[31,33.8],[37.5,31.5],[35.5,26.8],[28,25],[14,25],[0,25.2],[-14,25],[-24,25],[-32.5,26.4],[-37,31],[-33,35.2],[-24,35.6],[-12,33.6],[2,32.8],[14,32],[20.5,29.6],[20.5,25],[13,21.4],[7,19.4],[3.1,17.4]].map(([u,v])=>new THREE.Vector3(u,0,v)));
const surf={on:false,t:0,k:0,out:0,l:0,yaw:0,amp:0,sea:1,air:9,hop:0,idle:9,roll:0,walk:1,cam:new THREE.Vector3(),q:new THREE.Quaternion(),look:new THREE.Vector3(),from:new THREE.Vector3(),pos:new THREE.Vector3(),dir:new THREE.Vector3()};
const slope=v=>v<12.1?0:v<13.1?-.6*soften(v-12.1):-.6-.85*soften((v-13.1)/3.6),WET=[2.9,16.4],LAWN2=[1.5,10.6];
const rideWave=()=>{if(morph||room.ride||dark||calm)return;room.face=null;const p=bod.parent.position;surf.from.copy(p);Object.assign(surf,{on:true,t:0,out:0,l:0,yaw:.4,amp:0,sea:1,air:9,hop:4,idle:9,roll:0,fresh:true,said:false,walk:Math.max(.4,p.distanceTo(toScene(...WET))/5.5)});
 room.ride={kind:'surf',keep:true,steer:[0,0],leave:'Back to the <b>beach</b>',at:toScene(2,14),off:stopWave,pose(h,at,dt,t){const S=surf,w=S.t<S.walk||S.out>.35,a=Math.sin(t*14)*.75,up=S.air<1?Math.sin(S.air*Math.PI):0;h.g.rotation.y+=((w?0:1.2*S.sea)-h.g.rotation.y)*Math.min(1,dt*6);
   if(w){h.legs.forEach((l,i)=>l.rotation.set(i?-a:a,0,0));h.arms.forEach((q,i)=>q.rotation.set(i?a:-a,0,(i?1:-1)*.2));h.head.rotation.set(0,0,0);bod.position.y=0;}
   else{h.legs[0].rotation.set(-.12-up*.5,0,-.4);h.legs[1].rotation.set(-.12-up*.5,0,.4);h.arms[0].rotation.set(-.2,0,-1.25-Math.sin(t*2.3)*.18-up*.6);h.arms[1].rotation.set(-.2,0,1.25+Math.sin(t*2.1)*.18+up*.6);h.head.rotation.set(0,-1*S.sea,0);bod.position.y=-.05;}}};
 room.toast(matchMedia('(pointer:coarse)').matches?'Here we go, hold on':'Left and right to steer, up to jump');};
const stopWave=()=>{room.ride=null;surf.on=false;const p=bod.parent,h=heroes[dayHero];p.position.copy(toScene(...LAWN2));p.rotation.set(0,Q+Math.PI,0);room.face=Q+Math.PI;bod.rotation.set(0,0,0);bod.position.y=0;if(h)h.g.rotation.y=0;last.copy(p.position);parts.wave.w.visible=parts.wave.spray.visible=false;parts.wave.bits.forEach(b=>{b.t=9;});};
const splash=(x,y,z,vx,vy,vz,s)=>{const W=parts.wave,b=W.bits[W.next=(W.next+1)%W.bits.length];Object.assign(b,{t:0,x,y,z,vx,vy,vz,s});};
const waveMove=(t,dt)=>{const S=surf,b=parts.board,W=parts.wave,p=bod.parent;if(calm)return;
 if(!S.on){b.position.set(3.1,-1.82+Math.sin(t*1.4)*.04,17.4);b.rotation.set(Math.sin(t*1.1)*.03,.4,Math.sin(t*1.5)*.05);}
 else{S.t+=dt;const T=S.t-S.walk-.6,k=Math.max(0,Math.min(1,T/SWELL)),w=.07,s=(k<w?k*k/(2*w):k>1-w?1-w-(1-k)*(1-k)/(2*w):k-w/2)/(1-w),env=Math.min(1,k*12,(1-k)*12),[ix,iy]=room.ride.steer,SEA=-1.9;
  line.getPointAt(Math.min(1,s),S.pos);line.getTangentAt(Math.min(.9999,s),S.dir);const d=S.dir,X=S.pos,one=d.x<-.8&&X.z<29,two=d.x>.8&&X.z>29.5&&X.x<18;
  const amp=one?soften((27-X.x)/8)*soften((X.x+24)/8):two?soften((X.x+23)/8)*soften((17-X.x)/8):0;S.amp+=(amp-S.amp)*Math.min(1,dt*5);if(one&&S.amp<.1)S.sea=1;if(two&&S.amp<.1)S.sea=-1;
  /* without keys the board draws its own turns */
  S.idle=ix||iy?0:S.idle+dt;const auto=S.idle>2.2,want=(auto?Math.sin(T*1.35)*1*S.sea+.35*S.sea*S.amp:-ix*1.75)*env,was=S.l;S.l+=(want-S.l)*Math.min(1,dt*2.4);const q=S.l*S.sea,vl=(S.l-was)/Math.max(dt,.001);
  S.hop-=dt;if(S.air<1){S.air+=dt/1.05;if(S.air>=1){S.air=9;for(let i=0;i<16;i++)splash(b.position.x,SEA+.2,b.position.z,Math.sin(i)*2.4,2+i%4,Math.cos(i)*2.4,1.3);}}else if(S.hop<0&&env===1&&((iy>0)||(auto&&S.amp>.85&&Math.sin(T*1.35)>.9))){S.air=0;S.hop=auto?4.6:1.3;}
  const up=S.air<1?Math.sin(S.air*Math.PI):0,face=S.amp*1.62*soften((q+.9)/2.9),y=SEA+.09+face+up*1.6+Math.sin(t*2.6)*.03*env;
  b.position.set(X.x+d.z*S.l,y,X.z-d.x*S.l);const yaw=k<=0?.4:Math.atan2(d.x,d.z)+Math.max(-.6,Math.min(.6,vl*.16));S.yaw+=Math.atan2(Math.sin(yaw-S.yaw),Math.cos(yaw-S.yaw))*Math.min(1,dt*6);S.roll+=((vl*-.13+S.sea*S.amp*.34*soften((q+.9)/2.9))-S.roll)*Math.min(1,dt*6);
  b.rotation.set(-.06*env-(S.air<1?Math.cos(S.air*Math.PI)*.45:0),S.yaw+(S.air<1?soften(S.air)*Math.PI*2*S.sea:0),S.roll,'YXZ');
  b.updateWorldMatrix(true,false);const seat=mp.set(0,.1,-.1);b.localToWorld(seat);
  if(S.t<S.walk){const a=S.t/S.walk,e=toScene(...WET);p.position.lerpVectors(S.from,e,a);p.position.y=slope((p.position.x+p.position.z)*SQ);turnTo(p,Math.atan2(e.x-S.from.x,e.z-S.from.z),dt*10);}
  else if(T<0){const a=(T+.6)/.6;p.position.copy(toScene(...WET,slope(WET[1]))).lerp(seat,soften(a));p.position.y+=Math.sin(a*Math.PI)*.6;turnTo(p,S.yaw+Q,dt*9);}
  else if(k<1){p.position.copy(seat);b.getWorldQuaternion(p.quaternion);}
  else{S.out+=dt;const a=Math.min(1,S.out/.35),r=Math.min(1,Math.max(0,S.out-.35)/1.15),e=toScene(...LAWN2);if(r<=0){p.position.copy(seat).lerp(toScene(...WET,slope(WET[1])),a);p.position.y+=Math.sin(a*Math.PI)*.4;}else{p.position.copy(toScene(...WET)).lerp(e,r);p.position.y=slope((p.position.x+p.position.z)*SQ);}turnTo(p,Q+Math.PI+.2,dt*8);if(r>=1){stopWave();room.toast('That was a great ride');}}
  last.copy(p.position);
  if(S.on){/* the camera stays on the beach side, so the wave is in full view */
   const fx=Math.sin(S.yaw),fz=Math.cos(S.yaw),gx=k<=0?fx:d.x,gz=k<=0?fz:d.z,sx=gz*S.sea,sz=-gx*S.sea,A=S.amp,by=SEA+face*.7;S.look.copy(toScene(b.position.x+gx*2.6+sx*A*.5,b.position.z+gz*2.6+sz*A*.5,by+1.15+up*.5));const e=was2.copy(toScene(b.position.x-gx*6.4-sx*A*2.9,b.position.z-gz*6.4-sz*A*2.9,SEA+3.1-A*.55));if(S.fresh){S.cam.copy(e);S.fresh=false;}else S.cam.lerp(e,1-Math.exp(-dt*3.8));mx.lookAt(S.cam,S.look,UP);S.q.setFromRotationMatrix(mx);
   /* the wave travels with the surfer */
   W.w.visible=A>.02;if(W.w.visible){W.w.position.set(X.x,SEA+.03,X.z);W.w.rotation.y=Math.atan2(d.x,d.z);W.w.scale.set(S.sea,1,1);const P=W.t.attributes.position,C=W.t.attributes.color;for(let a=0;a<=W.N;a++){const z=-19+a/W.N*41,end=soften((z+19)/9)*soften((22-z)/15),roll=1-soften((z+1.2)/7),foam=1-soften((z+12)/7),h=A*end*(1-foam*.45);for(let j=0;j<W.M;j++){const o=W.open[j],c=W.curl[j],n=a*W.M+j,m=j/(W.M-1),rip=Math.sin(z*1.9+t*9+j*.7)*.05*Math.sin(m*Math.PI);P.setXYZ(n,o[0]+(c[0]-o[0])*roll*A,(o[1]+(c[1]-o[1])*roll+rip)*h,z);mc.copy(W.tone[j]);const f=Math.max(foam*Math.sin(m*Math.PI)*1.2,j>2&&j<7?Math.max(0,Math.sin(z*2.6+t*10+j*1.3)-.55)*.7:0);const g=Math.min(1,f),sh=j>6&&j<12||foam>.4?.93+.07*Math.sin(z*2.3+t*7+j*1.9)*Math.sin(z*.9-j):1;C.setXYZ(n,(mc.r+(1-mc.r)*g)*(sh*2-1),(mc.g+(1-mc.g)*g)*sh,(mc.b+(1-mc.b)*g)*(sh*.7+.3));}}P.needsUpdate=C.needsUpdate=true;
    if(Math.random()<dt*60*A){const z=-2-Math.random()*8,l=1.2+Math.random()*1.6;splash(X.x+d.x*z+sx*l,SEA+(2.6+Math.random()*.7)*A,X.z+d.z*z+sz*l,-sx*(1+Math.random()*2)+d.x*2,1+Math.random()*1.8,-sz*(1+Math.random()*2)+d.z*2,.7+Math.random());}}
   if(env>.3&&S.air>1&&Math.random()<dt*50)splash(b.position.x-fx*1.2,y,b.position.z-fz*1.2,-fx*1.5+(Math.random()-.5)*2-sx*1.4,1.2+Math.random()*1.6,-fz*1.5+(Math.random()-.5)*2-sz*1.4,.5+Math.random()*.6);}
  W.spray.visible=S.on;W.bits.forEach((q,i)=>{q.t+=dt;const live=q.t<.95;if(live){q.vy-=7*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;}const r=live&&q.y>SEA-.1?q.s*.75*(1-q.t/.95):.0001;mx.makeScale(r,r,r);mx.setPosition(live?q.x:0,live?q.y:-9,live?q.z:0);W.spray.setMatrixAt(i,mx);});W.spray.instanceMatrix.needsUpdate=true;
  if(S.on)wakeMove(S.amp<.15&&S.air>1?env:0,b.position,S.yaw,.55);}
 chase(S,S.on&&S.t<S.walk+.6+SWELL*.985,dt,20);};

/* the ice cream cart: up to three scoops, and the visitor eats them while walking around */
const TASTES=['#fff0c9','#f79fb0','#80492e','#9fe0c0','#ffb233','#8f86dc'],cartAt=[-9.2,4.5],cone={g:null,balls:[],n:0,left:0,t:0,zoom:null},iceBox=document.querySelector('#ice'),iceKeys=[...iceBox.querySelectorAll('button')];
const makeCone=()=>{if(cone.g)return;const g=cone.g=grp(0,-.4,0,hero(dayHero).arms[0]),k=add(new THREE.ConeGeometry(.082,.27,18),new THREE.MeshStandardMaterial({color:'#d99a50',roughness:.8}),0,.03,0,g);k.rotation.x=Math.PI;for(let i=0;i<3;i++){const x=ring(.083-i*.02,.008,new THREE.MeshStandardMaterial({color:'#b87a36'}),0,.14-i*.065,0,g);x.rotation.x=Math.PI/2;}cone.balls=[0,1,2].map(i=>{const m=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.55}),o=grp(0,.2+i*.135,0,g);sp(.112-i*.006,m,0,0,0,o);for(let j=0;j<7;j++)sp(.034,m,Math.cos(j*.9)*.088,-.05,Math.sin(j*.9)*.088,o);o.m=m;o.pop=1;return o;});g.traverse(o=>{if(o.isMesh)o.castShadow=true;});};
const scoop=i=>{if(!room.ride||room.ride.kind!=='ice')return;if(cone.n>2){room.toast('Three scoops is the limit');return;}const b=cone.balls[cone.n++];b.m.color.set(TASTES[i]);b.pop=0;cone.left=cone.n;room.ride.leave='Take your <b>ice cream</b>';};
const visitCart=()=>{if(morph||room.ride||dark)return;makeCone();cone.n=cone.left=cone.t=0;cone.zoom=room.zoomNow();room.setZoom(.8);room.face=null;iceBox.hidden=false;
 room.ride={kind:'ice',keep:true,steer:[0,0],leave:'Leave the <b>cart</b>',at:toScene(-9.7,5.2),off:leaveCart,pose(h,at,dt,t){const p=bod.parent,e=toScene(...cartAt),k=Math.min(1,dt*7);p.position.lerp(e,k);turnTo(p,Q+.15,dt*7);h.head.rotation.set(.12,Math.sin(t*.8)*.2+.15,0);h.head.position.y=h.headY;h.arms[1].rotation.set(-.3,0,.25);holdCone(h,t,dt,0);}};};
const leaveCart=()=>{room.ride=null;iceBox.hidden=true;if(cone.zoom!==null&&!morph)room.setZoom(cone.zoom);cone.zoom=null;cone.t=0;};
const holdCone=(h,t,dt,lick)=>{const a=h.arms[0];a.rotation.set(-1.32-.5*lick,0,.12+.52*lick);cone.g.quaternion.copy(a.quaternion).conjugate();cone.g.rotateX(.5*lick);cone.balls.forEach((b,i)=>{b.pop=Math.min(1,b.pop+dt*3.2);const f=Math.max(0,Math.min(1,cone.left-i));b.visible=i<cone.n&&f>0;b.scale.setScalar(Math.max(.001,(.35+.65*f)*over(b.pop)));});};
/* every few seconds a lick, until the cone is empty */
const eatCone=(h,t,dt)=>{if(!cone.n||dark)return;cone.t+=dt;const c=cone.t%4.4,k=c>3?Math.sin((c-3)/1.4*Math.PI):0;if(c>3)cone.left=Math.max(0,cone.left-dt*.26);holdCone(h,t,dt,soften(k));h.head.rotation.x=.2*k;h.head.rotation.y=h.head.rotation.y*(1-k)+.12*k;if(cone.left<=.05&&k<.1){cone.n=0;room.toast('All gone, that was delicious');}};
iceKeys.forEach((b,i)=>b.addEventListener('click',()=>scoop(i)));
addEventListener('keydown',e=>{if(iceBox.hidden||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const i='123456'.indexOf(e.key);if(i>=0&&e.key.length===1){e.preventDefault();scoop(i);}});

/* fishing: wait until the float dips, then pull at the right moment */
const CATCH=[['a little yellow fish',3],['a blue fish',3],['a big red snapper',2],['a round pufferfish',2],['a tiny crab',2],['an old boot',2],['a message in a bottle, it says thank you for visiting',1.4],['a golden fish, that one is very rare',.9]],fishBox=document.querySelector('#fish'),rod={on:false,s:'',t:0,wait:3,lean:.95,n:0,found:new Set(),got:-1,end:new THREE.Vector3(),zoom:null},WATER=[-6,-1.86,17.3],HOLD=[-3.15,1.25,17.25];
const rodSay=()=>{fishBox.querySelector('span').innerHTML=`Caught <b>${rod.n}</b>, found <b>${rod.found.size}</b> of ${CATCH.length}`;};
const rodGo=(s,w)=>{rod.s=s;rod.t=0;if(w)rod.wait=w;};
const goFish=()=>{if(morph||room.ride||dark)return;room.face=null;rod.on=true;rodGo('cast');rod.zoom=room.zoomNow();room.pan=null;room.setZoom(innerWidth<innerHeight*.8?1.3:.78);fishBox.hidden=false;rodSay();
 room.ride={kind:'fish',keep:true,steer:[0,0],at:toScene(-3.6,17.7),off:stopFish,act:()=>rod.s==='bite'?{id:'pull',label:'Pull <b>now</b>',run:pull}:rod.s==='wait'?{id:'wait',label:'Wait for a <b>bite</b>',run:pull}:null,pose(h,at,dt,t){const p=bod.parent,k=Math.min(1,dt*7),e=toScene(-2.15,16.85),up=rod.s==='reel'||rod.s==='show'?1:0;p.position.lerp(e,k);turnTo(p,Q-Math.PI/2+.5,dt*7);rod.up=(rod.up||0)+(up-(rod.up||0))*Math.min(1,dt*8);h.arms.forEach((a,i)=>a.rotation.set(-1.15-rod.up*.55,0,(i?-1:1)*.32));h.head.rotation.set(rod.s==='bite'?.1:-.05-rod.up*.15,Math.sin(t*.6)*.1,0);h.head.position.y=h.headY;}};
 room.toast('Wait for the float to dip, then pull');};
const stopFish=()=>{room.ride=null;rod.on=false;fishBox.hidden=true;const F=parts.fish,p=bod.parent;F.line.visible=F.float.visible=F.mark.visible=false;F.rings.forEach(r=>{r.visible=false;});F.list.forEach(o=>{o.visible=false;});F.rod.position.set(-2.55,-.02,16.42);F.rod.rotation.set(-.1,0,.12);if(rod.zoom!==null&&!morph)room.setZoom(rod.zoom);rod.zoom=null;p.position.copy(toScene(-1.6,16.75));last.copy(p.position);};
const pull=()=>{if(rod.s==='bite'){let sum=0;const w=CATCH.map((c,i)=>{const x=c[1]*(rod.found.has(i)?.55:1)*(i===rod.got?.2:1);sum+=x;return x;});let r=Math.random()*sum,i=0;while(i<w.length-1&&(r-=w[i])>0)i++;rod.got=i;rodGo('reel');}else if(rod.s==='wait'){room.toast('Too early, wait for the float to dip');rodGo('back');}};
const fishMove=(t,dt)=>{const F=parts.fish;if(!F||!rod.on)return;const R=rod;R.t+=dt;const [X,Y,Z]=WATER,c=R.got>=0?F.list[R.got]:null;let lean=.95,sag=.45,e=R.end;F.mark.visible=R.s==='bite';F.list.forEach((o,i)=>{o.visible=i===R.got&&(R.s==='reel'||R.s==='show'||R.s==='keep');});
 const tip=L=>[-2.6-Math.sin(L)*2.28,.62+Math.cos(L)*2.28,17];
 if(R.s==='cast'){const k=Math.min(1,R.t/.95);lean=k<.35?.95-1.5*soften(k/.35):-.55+1.5*soften((k-.35)/.25);const a=soften((k-.42)/.58),[x,y]=tip(R.lean);e.set(x+(X-x)*a,y-.5*(1-a)+(Y-y+.5*(1-a))*a+Math.sin(a*Math.PI)*.9,17+(Z-17)*a);sag=.1;if(k>=1){rodGo('wait',2.2+Math.random()*4.2);R.ring=0;}}
 else if(R.s==='wait'){e.set(X,Y+Math.sin(t*2.1)*.035,Z);/* small false alarms */const q=(R.t*.9)%1.9;if(R.wait>3.6&&q<.14&&R.t>1&&R.t<R.wait-1)e.y-=.07;if(R.t>R.wait)rodGo('bite');}
 else if(R.s==='bite'){e.set(X+Math.sin(t*23)*.06,Y-.24+Math.sin(t*17)*.08,Z);lean=1.12+Math.sin(t*26)*.05;sag=.04;F.mark.position.y=.15+Math.abs(Math.sin(t*9))*.16;if(R.t>1.7){room.toast('It got away, try again');rodGo('wait',2+Math.random()*3.5);}}
 else if(R.s==='back'){const k=soften(R.t/.6),[x,y]=tip(R.lean);lean=.95-.6*k;e.set(X+(x-X)*k,Y+(y-.5-Y)*k,Z+(17-Z)*k);sag=.05;if(R.t>.75)rodGo('cast');}
 else if(R.s==='reel'){const k=soften(R.t/.8);lean=.95-.75*k;sag=.03;e.set(X+(HOLD[0]-X)*k,Y+(HOLD[1]-Y)*k+Math.sin(k*Math.PI)*1.3,Z+(HOLD[2]-Z)*k);if(R.t>.8){R.n++;R.found.add(R.got);rodSay();room.toast((R.found.size===CATCH.length&&!R.all?(R.all=true,'You found them all, the last one was '):'You caught ')+CATCH[R.got][0]);rodGo('show');}}
 else if(R.s==='show'){lean=.2;sag=.02;e.set(HOLD[0]+Math.sin(t*3)*.05,HOLD[1]+Math.sin(t*2)*.03,HOLD[2]);if(R.t>2.3)rodGo('keep');}
 else if(R.s==='keep'){lean=.2;const k=soften(R.t/.55);e.set(HOLD[0]+(-1.2-HOLD[0])*k,HOLD[1]+(.45-HOLD[1])*k+Math.sin(k*Math.PI)*.7,HOLD[2]+(16.42-HOLD[2])*k);if(R.t>.6)rodGo('cast');}
 R.lean+=(lean-R.lean)*Math.min(1,dt*(R.s==='cast'?16:10));F.rod.position.set(-2.6,.62,17);F.rod.rotation.set(0,0,R.lean);const [x,y,z]=tip(R.lean),fish=R.s==='reel'||R.s==='show'||R.s==='keep';
 F.float.visible=!fish;F.float.position.copy(e);if(c&&fish){c.position.copy(e);c.rotation.set(0,R.s==='show'?Math.sin(t*2.2)*.5:t*6,R.s==='show'?Math.sin(t*13)*.13:0);c.scale.setScalar((c.userData.s=c.userData.s||c.scale.x)*1.35*(R.s==='keep'?1-soften((R.t-.2)/.35)*.75:1));}
 F.line.visible=R.s!=='keep';const p=F.line.geometry.attributes.position;for(let i=0;i<16;i++){const k=i/15;p.setXYZ(i,x+(e.x-x)*k,y+(e.y+(fish?.02:.25)-y)*k-Math.sin(k*Math.PI)*sag,z+(e.z-z)*k);}p.needsUpdate=true;
 F.rings.forEach((r,i)=>{const on=R.s==='bite'||(R.s==='wait'&&R.t<1.4)||(R.s==='reel'&&R.t<.5),k=(t*(R.s==='bite'?1.7:.8)+i*.5)%1;r.visible=on;if(on){r.scale.setScalar(.6+k*3);r.material.opacity=.8*(1-k);}});};
fishBox.querySelector('button').addEventListener('click',()=>{if(rod.on)room.ride.off();});

/* the campfire: four chords and a song on the ukulele. Every string is a short burst of noise that rings out */
const ukeBox=document.querySelector('#uke'),ukeKeys=[...ukeBox.querySelectorAll('button')],uke={on:false,song:false,ac:null,made:new Map(),last:-99,hit:0,dir:1,n:0,t0:0,note:0,g:null,zoom:null},UKE=[[67,60,64,72],[69,60,64,69],[69,60,65,69],[67,62,67,71]],EIGHTH=60/104/2,TUNE=[[76,0,79,0,81,79,76,0],[72,0,76,0,79,76,72,0],[69,0,72,0,77,76,72,0],[71,0,74,0,79,0,74,0]];
const pluck=(n,t,v)=>{const a=uke.ac;let b=uke.made.get(n);if(!b){const sr=a.sampleRate,N=Math.round(sr/(440*2**((n-69)/12))),L=Math.round(sr*1.5),d=new Float32Array(L),r=new Float32Array(N);let p=0;for(let i=0;i<N;i++){p=p*.45+(Math.random()*2-1)*.55;r[i]=p;}for(let i=0;i<L;i++){const j=i%N,x=r[j];d[i]=x*Math.min(1,(L-i)/2500);r[j]=(x+r[(j+1)%N])*.5*.9955;}b=a.createBuffer(1,L,sr);b.getChannelData(0).set(d);uke.made.set(n,b);}const s=a.createBufferSource(),g=a.createGain();s.buffer=b;g.gain.value=v;s.connect(g);g.connect(uke.out);s.start(t);};
const strum=(c,t,down,v)=>{UKE[c].forEach((n,i)=>pluck(n,t+(down?i:3-i)*.017,v*(.85+i*.05)));};
const ukeShow=down=>{uke.last=performance.now()/1000;uke.hit=1;uke.dir=down?1:-1;const C=parts.camp,o=C.notes[uke.note++%5];o.userData.t=0;o.userData.x=(Math.random()-.5)*.9;};
const ukePress=i=>{if(!uke.on)return;uke.ac.resume();if(i===4){uke.song=!uke.song;uke.n=0;uke.t0=uke.ac.currentTime+.08;}else{strum(i,uke.ac.currentTime+.01,true,.5);ukeShow(true);}const b=ukeKeys[4];b.classList.toggle('on',uke.song);b.setAttribute('aria-pressed',uke.song);b.lastChild.textContent=uke.song?'Stop the song':'Play a song';};
const ukeLoop=()=>{const a=uke.ac;if(!uke.song)return;while(uke.t0+uke.n*EIGHTH<a.currentTime+.14){const s=uke.n%8,b=(uke.n/8|0)%4,t=Math.max(a.currentTime,uke.t0+uke.n*EIGHTH+(s%2?EIGHTH*.14:0)),d=[1,0,1,2,0,2,1,2][s];if(d){strum(b,t,d===1,s===0?.4:.26);const w=(t-a.currentTime)*1000;setTimeout(()=>{if(uke.on&&uke.song)ukeShow(d===1);},w);}if(uke.n>=32&&TUNE[b][s])pluck(TUNE[b][s],t,.5);uke.n++;}};
const sitFire=()=>{if(morph||room.ride||dark)return;try{if(!uke.ac){const a=uke.ac=new (window.AudioContext||window.webkitAudioContext)(),c=a.createDynamicsCompressor();uke.out=a.createGain();uke.out.gain.value=.8;uke.out.connect(c);c.connect(a.destination);}}catch(e){return;}
 clearTimeout(uke.bye);uke.ac.resume();uke.out.gain.cancelScheduledValues(uke.ac.currentTime);uke.out.gain.setValueAtTime(.8,uke.ac.currentTime);if(!uke.g){uke.g=parts.camp.makeUke(hero(dayHero).g);uke.g.traverse(o=>{if(o.isMesh)o.castShadow=true;});uke.g.position.set(-.12,.62,.31);uke.g.rotation.set(-.12,-.18,.22);}
 Object.assign(uke,{on:true,song:false,last:-99,hit:0});const b=ukeKeys[4];b.classList.remove('on');b.setAttribute('aria-pressed',false);b.lastChild.textContent='Play a song';ukeBox.hidden=false;uke.g.visible=true;parts.camp.rest.visible=false;uke.run=setInterval(ukeLoop,30);uke.zoom=room.zoomNow();room.pan=null;room.setZoom(innerWidth<innerHeight*.8?1.25:.8);room.face=null;
 room.ride={kind:'fire',keep:true,steer:[0,0],leave:'Leave the <b>campfire</b>',at:toScene(3.7,8.7),off:leaveFire,pose(h,at,dt,t){const p=bod.parent,k=Math.min(1,dt*6);p.position.lerp(toScene(3.7,6.58,.04),k);turnTo(p,Q,dt*7);uke.hit=Math.max(0,uke.hit-dt*5);const s=uke.hit*uke.dir,m=parts.party?1:0;bod.rotation.set(0,0,Math.sin(t*2.8)*.035*m);h.legs.forEach((l,i)=>l.rotation.set(-1.32,0,(i?1:-1)*.12));h.arms[0].rotation.set(-.82+s*.2,0,.5+s*.08);h.arms[1].rotation.set(-1.22,0,.3);h.head.rotation.set(.1+Math.sin(t*5.6)*.04*m,Math.sin(t*.7)*.18+.08,Math.sin(t*2.8)*.07*m);h.head.position.y=h.headY;}};
 room.toast(matchMedia('(pointer:coarse)').matches?'Tap a chord, or play a song':'Press 1 to 5 to play the ukulele');};
const leaveFire=()=>{room.ride=null;uke.on=uke.song=false;clearInterval(uke.run);ukeBox.hidden=true;parts.party=false;uke.g.visible=false;parts.camp.rest.visible=true;const a=uke.ac;uke.out.gain.setValueAtTime(uke.out.gain.value,a.currentTime);uke.out.gain.linearRampToValueAtTime(0,a.currentTime+.3);uke.bye=setTimeout(()=>{if(!uke.on)a.suspend();},450);if(uke.zoom!==null&&!morph)room.setZoom(uke.zoom);uke.zoom=null;const p=bod.parent;p.position.copy(toScene(2,6.8));bod.rotation.set(0,0,0);last.copy(p.position);};
ukeKeys.forEach((b,i)=>b.addEventListener('click',()=>ukePress(i)));
addEventListener('keydown',e=>{if(!uke.on||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const i='12345'.indexOf(e.key);if(i>=0&&e.key.length===1){e.preventDefault();ukePress(i);}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&uke.on)room.ride.off();});
/* friends and animals enjoy the music while it plays, and the fire lights up the grass */
const campMove=(t,dt)=>{const C=parts.camp;if(!C)return;/* the page view has no pier, so nobody may stay out there */if(!inRoom()&&!morph&&!room.ride){const p=bod.parent.position;if((p.x+p.z)*SQ>9){p.copy(toScene(0,7.4));last.copy(p);}}parts.party=uke.on&&performance.now()/1000-uke.last<5;C.sparks.visible=!calm;C.notes.forEach(o=>{const u=o.userData;u.t+=dt/1.9;o.visible=u.t<1;if(!o.visible)return;o.position.set(u.x+Math.sin(u.t*5+u.x*4)*.16,1.55+u.t*1.35,-1);o.rotation.set(-.6,0,Math.sin(u.t*7)*.2);o.material.opacity=Math.min(1,(1-u.t)*2.5);o.scale.setScalar(Math.min(1,u.t*6)*.95);});
 const f=calm?0:Math.sin(t*11)*.06+Math.sin(t*17)*.05,n=air.star+air.dusk*.4;glow.position.copy(toScene(3.7,7.75,1.05));glow.color.set('#ff9440');glow.distance=5+4*n;glow.intensity=inRoom()?.3+1.5*n+f*(1+n):0;C.pool.material.opacity=.14+.5*n+f*.5;};

/* the boat ride: once around the island, past the city and under the bridge. The arrow keys steer a little */
const CRUISE=42,DOCK=[0,18.95],route=new THREE.CatmullRomCurve3([[0,18.95],[6,19.4],[15,20],[25,15.5],[32,6],[37,-6],[40.5,-19],[36.5,-30],[24,-34.5],[10,-31.5],[-1,-29],[-11,-28.5],[-17.6,-25.5],[-18.8,-19],[-21,-13],[-26,-6.5],[-28.5,2],[-27,11],[-18.5,18.5],[-8,19.6],[0,18.95]].map(([u,v])=>new THREE.Vector3(u,0,v)));
const sail={on:false,t:0,k:0,sx:0,yaw:Math.PI/2,roll:0,walk:0,said:0,from:new THREE.Vector3(),pos:new THREE.Vector3(),dir:new THREE.Vector3(1,0,0),cam:new THREE.Vector3(),look:new THREE.Vector3(),q:new THREE.Quaternion(),seat:new THREE.Vector3(),pan:new THREE.Vector3(),spy:0};
/* back to the normal camera at once, before the world changes */
const camHome=()=>{fly.k=sail.k=surf.k=0;if(cam.fov!==38){cam.fov=38;cam.updateProjectionMatrix();}};
const rideBoat=()=>{if(morph||room.ride||dark||calm)return;room.face=null;const p=bod.parent.position;sail.from.copy(p);Object.assign(sail,{on:true,t:0,sx:0,yaw:Math.PI/2,roll:0,said:0,spy:0,fresh:true,walk:Math.max(.25,p.distanceTo(toScene(0,17.3))/5)});
 room.ride={kind:'boat',keep:true,steer:[0,0],leave:'Back to the <b>island</b>',at:toScene(0,15),off:stopBoat,pose(h,at,dt,t){const T=sail.t,w=T<sail.walk,k=Math.max(0,Math.min(1,(T-sail.walk)/.7)),a=w?Math.sin(T*13)*.7:0;h.legs.forEach((l,i)=>{l.rotation.set(w?(i?-a:a):-1.4*k,0,0);});h.arms.forEach((q,i)=>{q.rotation.set(w?(i?a:-a):-1.15*k+Math.sin(t*1.4+i)*.04,0,(i?-1:1)*.14*k);});h.head.rotation.set(0,w?0:-sail.sx*.25-sail.spy*.7,0);}};
 if(!matchMedia('(pointer:coarse)').matches)room.toast('All aboard, you can steer with the arrow keys');};
const stopBoat=()=>{room.ride=null;sail.on=false;const p=bod.parent;p.position.copy(toScene(0,16.7));p.rotation.set(0,Q+Math.PI,0);room.face=Q+Math.PI;bod.rotation.set(0,0,0);last.copy(p.position);parts.dolphins.forEach(d=>{d.g.visible=d.r.visible=false;d.out=false;});parts.wake.pts.length=0;};
const boatMove=(t,dt)=>{const b=parts.boat;if(!b||calm)return;const p=bod.parent,SEA=-1.9;
 parts.flag.rotation.y=Math.sin(t*5)*.22;let k=0;
 if(!sail.on){b.position.set(DOCK[0],SEA+Math.sin(t*1.3)*.05,DOCK[1]);b.rotation.set(Math.sin(t*.9)*.015,Math.PI/2,Math.sin(t*1.1)*.035);
  /* the view follows a visitor who walks down the pier */
  const v=(p.position.x+p.position.z)*SQ,e=soften((v-9.5)/6);if(!room.ride)room.pan=e>0?sail.pan.set(e*5,0,e*5):null;}
 else{sail.t+=dt;const T=sail.t-sail.walk-1;k=Math.max(0,Math.min(1,T/CRUISE));const w=.09,s=(k<w?k*k/(2*w):k>1-w?1-w-(1-k)*(1-k)/(2*w):k-w/2)/(1-w),env=Math.min(1,k*10,(1-k)*10),[ix]=room.ride.steer;
  route.getPointAt(Math.min(1,s),sail.pos);route.getTangentAt(Math.min(.9999,s),sail.dir);const d=sail.dir;sail.sx+=(ix-sail.sx)*Math.min(1,dt*1.8);
  b.position.set(sail.pos.x-d.z*sail.sx*1.9*env,SEA+Math.sin(t*1.3)*.05+Math.sin(t*2.7)*.03*env,sail.pos.z+d.x*sail.sx*1.9*env);
  const want=k<=0||k>.985?Math.PI/2:Math.atan2(d.x,d.z)-sail.sx*.22*env,turn=Math.atan2(Math.sin(want-sail.yaw),Math.cos(want-sail.yaw))*Math.min(1,dt*2.6);sail.yaw+=turn;sail.roll+=((turn/Math.max(dt,.001))*.22-sail.roll)*Math.min(1,dt*3);b.rotation.set(-.055*env+Math.sin(t*2.1)*.022,sail.yaw,Math.max(-.2,Math.min(.2,sail.roll))+Math.sin(t*1.1)*.03,'YXZ');
  /* walk down the pier, hop in, then sit behind the wheel */
  b.updateWorldMatrix(true,false);b.localToWorld(sail.seat.set(0,.24,-.22));const end=toScene(0,17.3);
  if(sail.t<sail.walk){p.position.lerpVectors(sail.from,end,sail.t/sail.walk);const a=Math.atan2(end.x-sail.from.x,end.z-sail.from.z);p.rotation.set(0,p.rotation.y+Math.atan2(Math.sin(a-p.rotation.y),Math.cos(a-p.rotation.y))*Math.min(1,dt*10),0);}
  else if(sail.t<sail.walk+.7){const a=(sail.t-sail.walk)/.7,y=Q+Math.PI/2;p.position.lerpVectors(end,sail.seat,soften(a));p.position.y+=Math.sin(a*Math.PI)*.7;p.rotation.set(0,p.rotation.y+Math.atan2(Math.sin(y-p.rotation.y),Math.cos(y-p.rotation.y))*Math.min(1,dt*9),0);}
  else{p.position.copy(sail.seat);b.getWorldQuaternion(p.quaternion);}last.copy(p.position);
  /* follow from behind, and look over to the city while passing it */
  const B=b.position,near=B.z<-20?soften((13-B.x)/9)*soften((B.x+15.5)/7):0;sail.spy+=(near-sail.spy)*Math.min(1,dt*2);const fx=Math.sin(sail.yaw),fz=Math.cos(sail.yaw),rx=-fz,rz=fx,y=sail.spy,low=B.x<-9?soften((B.z+27.5)/5)*soften((-9.5-B.z)/4):0;
  sail.look.copy(toScene(B.x+fx*(4-y*2)+rx*y*7,B.z+fz*(4-y*2)+rz*y*7,.35+y*1.1-low*.5));const eye=mp.copy(toScene(B.x-fx*(7-y*1.2)-rx*y*3.4,B.z-fz*(7-y*1.2)-rz*y*3.4,1.75-y*.2-low*1.95));if(sail.fresh){sail.cam.copy(eye);sail.fresh=false;}else sail.cam.lerp(eye,1-Math.exp(-dt*3.6));mx.lookAt(sail.cam,sail.look,UP);sail.q.setFromRotationMatrix(mx);
  if(sail.said<1&&B.z<-26&&B.x<16){sail.said=1;room.toast('George Town is coming up on the right');}if(sail.said<2&&B.z>-25.5&&B.x<-14&&B.z<-20){sail.said=2;room.toast('Now under the Penang Bridge');}
  dolphinMove(dt,(k>.09&&k<.4)||(k>.79&&k<.93),fx,fz,env);
  if(k>=1){stopBoat();room.toast('Welcome back to the island');}}
 if(!surf.on)wakeMove(k,b.position,sail.yaw,1);chase(sail,sail.on&&k<.985,dt,18);};
/* after both rides: clouds stay out of the way, and the normal lens comes back */
const seaEnd=()=>{const k=Math.max(sail.k,surf.k);parts.clouds.forEach(c=>{c.g.position.y=c.y+soften(k)*9;});if(!k&&cam.fov!==38){cam.fov=38;cam.updateProjectionMatrix();}};
const wakeMove=(k,b,yaw,wide)=>{const {N,t,o,pts}=parts.wake,a=pts[0];if(k>0){if(!a||Math.hypot(a[0]-b.x,a[1]-b.z)>.22)pts.unshift([b.x,b.z,Math.sin(yaw),Math.cos(yaw)]);if(pts.length>N)pts.length=N;}else pts.pop();o.visible=pts.length>1;if(!o.visible)return;const P=t.attributes.position,C=t.attributes.color;
 for(let r=0;r<3;r++)for(let i=0;i<N;i++){const [x,z,fx,fz]=pts[Math.min(i,pts.length-1)],q=i/N,m=r===2?0:(r?1:-1)*(.62+i*.034)*wide,w=(r===2?.42+q*.5:.07+q*.12)*wide,f=r===2?-1.9*wide:.55,j=(r*N+i)*2,al=i>=pts.length-1?0:Math.pow(1-q,1.4)*(r===2?.4:.8)*Math.min(1,i/3);[m-w,m+w].forEach((s,n)=>{P.setXYZ(j+n,x+fx*f-fz*s,0,z+fz*f+fx*s);C.setW(j+n,al);});}
 P.needsUpdate=C.needsUpdate=true;};
const dolphinMove=(dt,on,fx,fz,env)=>{const b=parts.boat.position,SEA=-1.9;parts.dolphins.forEach((d,i)=>{d.c+=dt/2.3;if(d.c>=1){d.c-=1;d.out=on;d.x=b.x+fx*(5.2+i*1.8)-fz*(3.4+i*1.5);d.z=b.z+fz*(5.2+i*1.8)+fx*(3.4+i*1.5);d.fx=fx;d.fz=fz;}
 const j=d.c/.62;d.g.visible=d.out&&j<1;d.r.visible=d.out;if(!d.out)return;const go=5.2*2.3*d.c;if(j<1){d.g.position.set(d.x+d.fx*go,SEA-.75+Math.sin(j*Math.PI)*2.3,d.z+d.fz*go);d.g.rotation.set(-Math.atan2(Math.cos(j*Math.PI)*2.3*Math.PI/.62,5.2*2.3),Math.atan2(d.fx,d.fz),0,'YXZ');}
 /* a ring of foam where it leaves and enters the water */
 const late=d.c>.5,a=late?(d.c-.5)/.5:d.c/.5,at=late?.53:.07;d.r.position.x=d.x+d.fx*5.2*2.3*at;d.r.position.z=d.z+d.fz*5.2*2.3*at;d.r.scale.setScalar(.5+a*1.3);d.m.opacity=.85*(1-a);});};
const dayLand=[5.23,3.54],ENDBACK=7.5;
const startBack=()=>{if(morph||!dark||!inRoom())return;if(play.glide)dropBoard();if(room.ride)room.ride.off();camHome();room.face=null;room.travelled=true;const P=bod.parent;
 if(calm){window.swapLook();P.position.set(dayLand[0],0,dayLand[1]);hello();return;}
 const from=P.position.clone(),turn=P.rotation.y,mood0=play.mood;if(!day){setLook(false);setLook(true);P.position.copy(from);last.copy(from);}
 hero(dayHero).g.visible=false;wave.value.set(podAt[0],podAt[1]);morph={back:true,t:0,wait:4,worn:new Set(),from,turn,ui:false,float:0,r:0,cars:[],bots:bots.map(()=>null),mood0};const M=morph,seen=o=>{const d=day.list.get(o);return !!d&&d[0];};
 edgeA.value.set('#ffd23f');edgeB.value.set('#8be36b');front2.sea.M.value.set(-1,0,0);front2.floor.M.value.set(1,0,0);front2.town.M.value.set(0,-1,-9);Object.keys(isle).forEach(id=>front2[id].M.value.set(0,-1,-9));
 seaside.visible=cosy.visible=true;mini.visible=false;floor.material=floorCopy();pairsOn(M,true);[parts.water,parts.ripple,parts.wake.o,...parts.foam.map(m=>({material:m}))].forEach(o=>o.material.color.set('#ffffff'));parts.panes.emissive.set('#000000');
 M.roots=[...night.list].filter(([o,v])=>v[0]&&o.parent===scene&&!o.isLight&&!seen(o)).map(([o])=>o).filter(o=>o!==floor&&o!==wallB&&o!==wallL&&o.name!=='tower'&&!rug.includes(o)&&!Object.values(spots).includes(o)&&!isTwin(o));
 M.tower=scene.children.find(o=>o.name==='tower');M.lights=[...night.list.keys()].filter(o=>o.isPointLight&&o!==lamp&&o!==glow).map(o=>[o,o.intensity]);M.neon=outside.children.filter(o=>o!==parts.city&&o!==parts.rain&&!parts.fly.some(c=>c.p===o));
 M.bg=new THREE.Color(NIGHT);M.fog=new THREE.Fog(NIGHT,30,72);scene.background=M.bg;scene.fog=M.fog;sunAt(false);townHomes();
 pets.forEach(q=>{q.g.visible=false;});parts.road.forEach(g=>{g.visible=false;});rings.forEach(r=>{r.visible=false;});
 const e=effects(),c=new THREE.Color();fx.visible=true;e.bubble.visible=false;e.beam.material.opacity=0;e.list.forEach((b,i)=>{b.t=-1;e.bits.setColorAt(i,c.set(['#ff8f6b','#fff6e2','#f2c14e','#7cc96a','#ff9ec4'][i%5]));});e.bits.instanceColor.needsUpdate=true;e.wall.material.color.set('#ffcf4a');e.trail.forEach(o=>{o.visible=false;});e.flash.forEach(f=>{f.t=9;f.o.material.opacity=0;});
 room.ride={kind:'morph',at:from.clone(),off(){if(!inRoom()&&morph)endMorph();}};room.setZoom(1.1);};
const backMove=(t,dt)=>{const M=morph,e=effects(),P=bod.parent;outside.visible=true;ticks.forEach(f=>f(t,dt));seaside.visible=cosy.visible=true;dayTicks.forEach(f=>f(t));lawnTicks.forEach(f=>f(t));scene.background=M.bg;scene.fog=M.fog;
 if(M.wait>0)M.wait--;else M.t+=Math.min(dt,.04);const T=M.t,s=Math.max(0,T-1.25),r=M.r=4.6*s+.95*s*s*s;
 /* first light: purple, then peach, then a blue sky */
 {const k=step01(T,1.1,4.5),a=(1-k)*3,i=Math.min(2,a|0);M.bg.copy(sky[i]).lerp(sky[i+1],a-i);M.fog.color.copy(M.bg);const d=cam.position.length();M.fog.near=d+8+8*k;M.fog.far=d+50+28*k;parts.mix.value=1-step01(T,2.2,4.8);
  [hemi,sun].forEach((l,j)=>{const a=night.lamps[j],b=day.lamps[j];l.color.setHex(a[0]).lerp(mc.setHex(b[0]),k);if(l.groundColor)l.groundColor.setHex(a[1]).lerp(mc.setHex(b[1]),k);l.intensity=j?a[2]*(1-step01(T,.2,.9))+b[2]*step01(T,2.2,4.4):a[2]+(b[2]-a[2])*k;});M.lights.forEach(([l,i])=>{l.intensity=i*(1-step01(T,1.3,3.2));});}
 front2.sea.M.value.set(-1,0,s?r:-3);front2.sea.L.value=s?.8:0;front2.floor.M.value.set(1,0,s?-r:50);floor.visible=r<24;pairsMove(M,T,r,dt);
 /* the wave of sunlight, with petals */
 e.wall.visible=s>0&&r<70;e.wall.position.set(podAt[0],(r<14?0:-1)+.9,podAt[1]);e.wall.scale.set(r,2.4,r);e.wall.material.opacity=.7*(1-step01(r,18,60));
 e.list.forEach((b,i)=>{if(b.t<0&&s>0&&r>far(b.x,b.z))b.t=0;if(b.t>=0)b.t+=dt;const k=b.t/1.5,q=b.t<0||k>1?0:Math.sin(k*Math.PI)*b.s;mx.compose(mp.set(b.x+Math.sin(b.t*3+i)*.3,k*(1.3-k)*b.h*2.2,b.z),mq.setFromAxisAngle(ms.set(.6,.7,.4).normalize(),b.t*5+i),ms.set(Math.max(.0001,q),Math.max(.0001,q*.35),Math.max(.0001,q)));e.bits.setMatrixAt(i,mx);});e.bits.instanceMatrix.needsUpdate=true;
 e.flash.forEach(f=>{f.t+=dt;const k=Math.min(1,f.t/.5);f.o.visible=k<1;f.o.scale.setScalar(f.s*(.9+k*1.4));f.o.material.opacity=.85*(1-k)*(1-k);});
 /* the sun wakes, shakes, breaks out and climbs behind the island */
 {const w=step01(T,.15,.45),up=step01(T,1.05,3.6),out=step01(T,5.3,7.2),k=Math.max(0,Math.min(1,(T-.95)/.5));pod.wake(w>.5);pod.sun.position.set(podAt[0]+(-9-podAt[0])*up+Math.sin(t*46)*.035*w*(T<1.05?1:0),1.12+Math.sin(k*Math.PI)*.5+up*11+out*9,podAt[1]+(-9-podAt[1])*up);pod.sun.scale.setScalar((1+w*.18)*(1+up*4.6));pod.sun.rotation.set(-.55*up,Q+up*Math.PI*2,0);pod.rays.rotation.z=t*.8;pod.halo.material.opacity=.35+.4*w-.25*step01(T,3,5);
  pod.glass.visible=T<1;if(T>=1&&!M.broke){M.broke=true;e.pop(podAt[0],1.2,podAt[1],6,'#ffd977');}pod.lid.position.y=pod.lidY+Math.max(0,T-1)*9;pod.lid.rotation.x=Math.max(0,T-1)*7;pod.lid.visible=T<2.2;pod.mark.scale.setScalar(Math.max(.001,.58*(1-step01(T,.2,.75))));pod.base.scale.y=Math.max(.001,1-step01(T,1.3,1.9));pod.base.visible=T<1.9;pod.pool.material.opacity=.9*(1-step01(T,1,1.7));pod.zz.forEach(o=>{o.visible=false;});}
 /* the lights go out and the walls sink, so the house is open */
 M.roots.forEach((o,i)=>{const a=.75+i/M.roots.length*.5;o.visible=T<a||(T<a+.2&&Math.sin(T*70+i)>0);});M.neon.forEach((o,i)=>{const a=1.3+(i%6)*.15;o.visible=T<a||(T<a+.25&&Math.sin(T*60+i*2)>0);});[[wallL,1-step01(T,1.15,2)],[wallB,1-step01(T,1.3,2.15)]].forEach(([o,k])=>{o.visible=k>.004;o.scale.y=Math.max(.001,k);o.position.y=-.3+2.3*k;});
 {const k=1-step01((r-far(.3,.3))/5,0,1);rug.forEach(o=>{o.visible=k>.02;o.scale.set(Math.max(.01,k),1,Math.max(.01,k));});}
 if(parts.rain){parts.rain.visible=T<1.6;parts.rain.material.opacity=.28*(1-step01(T,.7,1.6));}
 /* the booths fly back to their places, and build their roofs on the way */
 Object.keys(isle).forEach((id,i)=>{const h=1.95+i*.2,k=Math.max(0,Math.min(1,(T-h)/2.05)),w=1-step01(k,.05,.88);between(id,w,Math.sin(Math.min(1,k*1.03)*Math.PI)*2.8);extra[id].visible=k>.35;if(k<1)front2[id].M.value.set(0,-1,-1.2+10.5*step01(k,.35,.95));else front2[id].M.value.set(0,0,1e3);
  if(k>.42&&!M.worn.has(id)){M.worn.add(id);wear(spots[id],day);signs[room.S.findIndex(q=>q.id===id)].draw();if(id==='experience')glowing.forEach((m,j)=>m.emissive.setHex(day.glow[j]));const [cxx,czz,wx,wz]=isle[id];e.pop(((wx+wz)*SQ+cxx)/2,3.6,((wz-wx)*SQ+czz)/2,5,'#ffe08a');}});
 if(!M.worn.has('projects')&&r>far(.3,.3)){M.worn.add('projects');wear(room.table,day);signs[room.S.findIndex(q=>q.id==='projects')].draw();e.pop(.3,1.2,.3,3.6,'#ffe08a');}
 if(!M.worn.has('bean')&&r>far(5.3,.2)){M.worn.add('bean');wear(bean,day);e.pop(5.3,.5,.2,1.8,'#ff9d7a');}
 /* the towers go back into the deep, six of them shrink into the town houses */
 M.tower.position.y=-13.35-step01(T,1.7,3.6)*32;
 parts.tops.forEach(([x,z,top],i)=>{const h=parts.homes.get(i),d=far(x,z);if(h){const j=(i*7%6)*.08,k=1-step01(T,3+j,4.8+j),w=(1.25+(3.3-1.25)*k)/3.3,H=h[2]*(1-k)+26*k;mx.compose(mp.set(h[0]+(x-h[0])*k,(-.5+(top-26+.5)*k)+H/2,h[1]+(z-h[1])*k),mq.setFromAxisAngle(Y1,Q*(1-k)),k<.004?ms.setScalar(.0001):ms.set(w,H/26,w));}else mx.makeTranslation(x,top-13-soften((r-d+2)/(8+d*.3))*40,z);parts.city.setMatrixAt(i,mx);});parts.city.instanceMatrix.needsUpdate=true;
 {const k=step01(T,3.9,5.1);parts.town.visible=k>0;parts.town.scale.y=2.2-1.2*k;front2.town.M.value.set(0,-1,-2+8.5*k);if(T>4.1&&(M.lit||0)<6&&T>4.1+(M.lit||0)*.12){const h=[...parts.homes.values()][M.lit=M.lit||0];M.lit++;e.pop(h[0],1.2,h[1],4,'#ffd977');}}
 /* the flying cars find their lane on the bridge again */
 parts.fly.forEach((c,i)=>{const g=parts.road[i],h=2.5+i*.13;if(!g){c.p.scale.setScalar(Math.max(.001,1-step01(T,2.2,2.9)));return;}if(T<h)return;let a=M.cars[i];if(!a)a=M.cars[i]={t:0,from:c.p.position.clone(),was:c.p.position.clone(),y:c.p.rotation.y,side:i%2?1:-1};if(a.done)return;a.t+=dt;const k=Math.min(1,a.t/2.7),w=step01(k,0,.93);g.getWorldPosition(mp);mp.y+=.05;c.p.position.copy(a.from).lerp(mp,w);c.p.position.y+=Math.sin(k*Math.PI)*6;c.p.position.x+=Math.sin(k*Math.PI)*a.side*3;c.p.scale.setScalar(1+Math.sin(Math.min(1,k+.05)*Math.PI)*1.7-.35*step01(k,.8,1));was2.copy(c.p.position).sub(a.was);if(was2.lengthSq()>1e-6){const y=Math.atan2(was2.x,was2.z);a.y+=Math.atan2(Math.sin(y-a.y),Math.cos(y-a.y))*Math.min(1,dt*7);}c.p.rotation.y=a.y;c.p.rotation.z=Math.sin(k*Math.PI)*a.side*.3;a.was.copy(c.p.position);
  const b=e.trail[i];b.visible=k>.04&&k<.96;b.position.copy(c.p.position);b.rotation.y=a.y;b.scale.set(1,1,.2+Math.sin(k*Math.PI)*5);if(k===1){a.done=true;c.p.visible=false;g.visible=true;e.pop(mp.x,mp.y+.3,mp.z,2.4,'#ffe08a');}});
 /* the robots float out and are pets again */
 bots.forEach((b,i)=>{const h=2.2+i*.18,q=pets[i];if(T<h||!q)return;let a=M.bots[i];if(!a)a=M.bots[i]={t:0,x:b.x,z:b.z,yaw:b.yaw};if(a.done)return;a.t+=dt;const k=Math.min(1,a.t/2.1),w=step01(k,.05,.95),x=(q.u+q.v)*SQ,z=(q.v-q.u)*SQ;b.x=a.x+(x-a.x)*w;b.z=a.z+(z-a.z)*w;b.yaw=a.yaw+Math.atan2(Math.sin(q.yaw+Q-a.yaw),Math.cos(q.yaw+Q-a.yaw))*w;b.sp=Math.sin(k*Math.PI)*1.6;b.g.position.y=Math.sin(k*Math.PI)*1.8;b.g.scale.setScalar(.92*(1+Math.sin(k*Math.PI)*.35));if(k===1){a.done=true;b.g.visible=false;q.g.visible=true;e.pop(x,.6,z,2,'#fff0b0');}});botPose(t,dt);
 /* the visitor hangs on a beach umbrella and sails down to the grass */
 {const up=step01(T,1.15,2.1),go=step01(T,2.1,5.5),dn=step01(T,5.2,6.6),open=over(step01(T,1,1.45)),y=(up*2.1+Math.sin(t*2)*.12*up+Math.sin(go*Math.PI)*1)*(1-dn);M.float=up*(1-step01(T,6.2,6.7));P.position.set(M.from.x+(dayLand[0]-M.from.x)*go,y,M.from.z+(dayLand[1]-M.from.z)*go);P.rotation.y=M.turn+Math.atan2(Math.sin(Q-M.turn),Math.cos(Q-M.turn))*up+step01(T,3,4.3)*Math.PI*4;
  if(T>3.65&&!M.worn.has('me')){M.worn.add('me');heroes[nightHero].g.visible=false;heroes[dayHero].g.visible=true;e.pop(P.position.x,y+.75,P.position.z,3,'#ffffff');}
  const f=Math.max(0,T-6.5);brolly.visible=open>0&&f<.95;brolly.position.set(.27+f*.6,1.12+f*f*7,.04);brolly.rotation.set(0,0,Math.sin(t*2)*.09*up-f*.5);brolly.children.forEach(o=>{if(o.userData.cloth)o.scale.set(Math.max(.05,open),1,Math.max(.05,open));});
  room.ride.at.set(P.position.x*(1-up*.7),0,P.position.z*(1-up*.7));const wideOut=innerWidth<innerHeight*.8?2.75:1.86,look=step01(T,2,3.2)*(1-step01(T,5,6.2));room.setZoom(T<1.1?1.1:wideOut);room.pan=(room.pan||new THREE.Vector3()).set(.3*look,0,-4.4*look);last.copy(P.position);}
 if(T>3.2&&!M.ui){M.ui=true;window.swapLook(true);document.body.classList.remove('cy');}
 rings.forEach((o,i)=>{const h=toIsle2(i);o.position.x=h[0];o.position.z=h[1];o.visible=T>5.9+i*.09;o.material.color.set(been(o)?'#3ec6b8':'#ff8a3d');});nightDraw();if(T>=ENDBACK||!inRoom())endMorph();};
const toIsle2=i=>{const s=room.S[i];return isle[s.id]?toIsle(s.id,...homes[i]):homes[i];};
/* the sun and moon button in the room starts the same change */
window.warpLook=()=>{if(calm||!inRoom()||!bod.parent)return false;if(morph)return true;if(dark)startBack();else{const p=bod.parent.position;startMorph(p.x,p.z,false);}return true;};
room.act=limit=>{if(!inRoom()||morph)return null;if(room.ride&&room.ride.act)return room.ride.act();if(room.ride&&room.ride.leave)return {id:room.ride.kind+' off'+room.ride.leave.length,label:room.ride.leave,run:room.ride.off};if(room.ride)return room.ride.kind==='picnic'?{id:'leave',label:'Leave the <b>picnic</b>',run:room.ride.off}:{id:'off',label:'Get off the <b>swing</b>',run:room.ride.off};
 const p=bod.parent.position,u=(p.x-p.z)*SQ,v=(p.x+p.z)*SQ,all=[];
 if(!dark){const e=Math.hypot((u+4.4)/2.8,(v-6.2)/1.65);if(e<1.75)all.push({id:'lake',odd:true,d:.3+Math.max(0,e-1)*.8+(v<5.2?1.2:0),label:'<small>This suspicious lake will take you to ???</small>Touch the <b>water</b>',run:()=>startMorph(...lakeAt,true)});}
 else{const d=Math.hypot(p.x-podAt[0],p.z-podAt[1]);if(d<2)all.push({id:'pod',odd:true,d:Math.max(.2,d-.9),label:'<small>Something warm is sleeping inside this ???</small>Wake it <b>up</b>',run:startBack});const e=Math.hypot(p.x-arcadeAt[0],p.z-arcadeAt[1]);if(e<1.5)all.push({id:'arcade',d:e,label:'Open the <b>game center</b>',run:openArcade});things(p).forEach(o=>all.push(o));}
 if(dark&&!calm)bots.filter(q=>!q.happy).forEach(q=>{const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<1.9)all.push({id:q.name+q.k,d,label:`Pet the <b>${q.name}</b>`,run:()=>petBot(q)});});
 if(!dark){const s=Math.hypot(u-12,v-1.1),c=Math.hypot(u+10.9,v-3.1),w=Math.hypot(u-1.5,v-10.6);if(s<2.3)all.push({id:'sky'+air.i,d:Math.max(.1,s-.9),label:'Change the <b>sky</b>',run:nextSky});if(c<2.7&&!cone.n)all.push({id:'ice',d:Math.max(.1,c-1.3),label:'Get an <b>ice cream</b>',run:visitCart});if(!calm&&w<1.6&&v<11.3)all.push({id:'surf',d:w,label:'Go <b>surfing</b>',run:rideWave});}
 if(!dark){const n=Math.hypot(u+7.5,v-3.8);if(n<1.9&&parts.feed.t>7)all.push({id:'feed',d:Math.max(.1,n-1),label:'Feed the <b>animals</b>',run:feedPets});const f=Math.hypot(u-3.7,v-7.7);if(f<2.7)all.push({id:'fire',d:Math.max(.1,f-1.5),label:'Sit by the <b>campfire</b>',run:sitFire});if(u<-1&&v>16)all.push({id:'fish',d:.05,label:'Go <b>fishing</b>',run:goFish});}
 if(!dark&&!calm&&u<.75&&u>(v>16?-1:-1.5)&&v>9.3)all.push({id:'boat',d:v>11.3?.1:Math.hypot(u+.4,11.3-v)*.8,label:'Take a <b>boat ride</b>',run:rideBoat});
 if(!dark&&!calm&&seatTwo){pets.filter(q=>(q.near||Math.hypot(q.u-u,q.v-v)<1.6)&&!q.happy).forEach(q=>{const d=Math.hypot(q.u-u,q.v-v);if(d<2.3)all.push({id:q.name,d,label:`Pet the <b>${q.name}</b>`,run:()=>petIt(q)});});
  const s=Math.hypot(seatAt[0]-u,seatAt[1]-v);if(s<2.3)all.push({id:'swing',d:s,label:'Ride the <b>swing</b>',run:rideOn});
  const e=Math.hypot(Math.max(0,Math.abs(u-7.9)-2.6),Math.max(0,Math.abs(v-3.7)-1.7));if(e<1)all.push({id:'picnic',d:e+.4,label:'Join the <b>picnic</b>',run:joinIn});}
 all.sort((a,b)=>a.d-b.d);return all[0]&&all[0].d<limit+.6?all[0]:null;};
const own=new Set([...rings,crew,fx,pod.g,brolly,outside,seaside,cosy,...Object.values(extra)]);
const heroes={},heroSet=new Set();
const hero=(()=>{
 const std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.75},o||{}));
 const frame=(hip,hipY,arm,armY,headY)=>{const g=new THREE.Group();return {g,body:grp(0,0,0,g),head:grp(0,headY,0,g),arms:[-1,1].map(d=>grp(d*arm,armY,0,g)),legs:[-1,1].map(d=>grp(d*hip,hipY,0,g)),headY};};
 const finish=(h,shade)=>{[h.body,h.head,...h.arms,...h.legs].forEach(q=>{join(q);q.traverse(o=>{if(o.isMesh&&!o.material.isMeshBasicMaterial){o.castShadow=true;o.receiveShadow=shade;}});});return h;};
 const face=(h,z,ink,blush)=>{[-1,1].forEach(d=>{sp(.036,ink,d*.11,.05,z,h);if(blush)sp(.048,blush,d*.185,-.035,z-.05,h,1,1,.4);});const m=ring(.058,.014,ink,0,-.03,z+.012,h,Math.PI);m.rotation.z=Math.PI;};
 /* neon light on the floor under the feet */
 const glowPad=(h,a,b)=>{const k=canvas(128,128,x=>{const g=x.createRadialGradient(64,64,6,64,64,64);g.addColorStop(0,a);g.addColorStop(.5,b);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);}),u=add(new THREE.PlaneGeometry(1.9,1.9),basic('#ffffff',{map:tex(k),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),0,.04,0,h.g);u.rotation.x=-Math.PI/2;return u;};
 /* the owner in small: the same head for the day and the night */
 const me=(h,skin,hair,ink)=>{const q=h.head;sp(.3,skin,0,.08,0,q);[-1,1].forEach(d=>sp(.06,skin,d*.295,.05,-.01,q,.6,1,1));const o=add(new THREE.SphereGeometry(.335,30,18,0,Math.PI*2,0,Math.PI*.5),hair,0,.115,-.045,q);o.rotation.x=-.42;
  [[-.2,.235,.17,.1,.95,1.5],[-.1,.285,.225,.11,.75,1.5],[.03,.305,.235,.11,.5,1.45],[.15,.285,.2,.105,.05,1.3],[.235,.22,.12,.09,-.5,1.3]].forEach(([x,y,z,r,a,l])=>{const f=sp(r,hair,x,y,z,q,.72,l,.55);f.rotation.set(-.5,0,a);});[[-.08,.42,-.1,.5],[.07,.425,-.12,-.3]].forEach(([x,y,z,a])=>{const f=sp(.1,hair,x,y,z,q,.8,.7,1.5);f.rotation.y=a;});};
 const make={
 /* day: ready for the beach, in an open flower shirt, shorts and flip-flops, with sunglasses on the head */
 beach(){const h=frame(.12,.44,.27,.86,1.12),skin=std('#efc09a'),hair=std('#25201f'),tee=std('#fffaf0'),ink=std('#26303d',{roughness:.4}),sun=std('#f2c14e'),b=h.body;
  const print=(w,rx,ry)=>{const x=tex(canvas(256,256,q=>{q.fillStyle='#2f9c98';q.fillRect(0,0,256,256);const leaf=(x,y,a)=>{q.save();q.translate(x,y);q.rotate(a);q.fillStyle='#1f7f7d';for(let i=-2;i<3;i++){q.save();q.rotate(i*.5);q.beginPath();q.ellipse(0,-24,6,24,0,0,7);q.fill();q.restore();}q.restore();},bloom=(x,y,r,c)=>{q.fillStyle=c;for(let i=0;i<5;i++){q.beginPath();q.ellipse(x+Math.cos(i*1.257)*r*.62,y+Math.sin(i*1.257)*r*.62,r*.6,r*.42,i*1.257,0,7);q.fill();}q.fillStyle='#f2c14e';q.beginPath();q.arc(x,y,r*.3,0,7);q.fill();};
   leaf(70,120,.6);leaf(190,230,-.7);leaf(210,80,2.4);leaf(40,240,2.8);bloom(64,62,32,'#fff6e2');bloom(188,150,34,'#ff8f6b');bloom(80,196,26,'#ff8f6b');bloom(214,30,22,'#fff6e2');}),false,rx,ry);return std('#ffffff',{map:x,side:THREE.DoubleSide,roughness:.85});};
  cy(.185,.25,.44,tee,0,.65,0,b);sp(.185,tee,0,.86,0,b,1,.5,1);{const g=new THREE.CylinderGeometry(.215,.305,.46,36,1,true,.42,Math.PI*2-.84);add(g,print(1,3,1.1),0,.66,0,b);const y=add(new THREE.SphereGeometry(.216,30,10,Math.PI/2+.42,Math.PI*2-.84,0,Math.PI/2),print(1,3,.6),0,.885,0,b);y.scale.y=.5;}
  [-1,1].forEach(d=>{const o=soft(.13,.07,.03,.012,std('#fff6e2'),d*.1,.955,.155,b);o.rotation.set(-.55,d*.35,d*-.65);});
  sp(.262,std('#ff7f5c'),0,.44,0,b,1,.42,1);[-1,1].forEach(d=>box(.016,.12,.016,std('#fff6e2'),d*.03,.37,.255,b));
  me(h,skin,hair,ink);face(h.head,.285,ink,std('#f3a583'));
  /* sunglasses pushed up on the hair */
  {const g=grp(0,.375,.2,h.head);g.rotation.x=-.72;[-1,1].forEach(d=>{sp(.09,ink,d*.105,0,.02,g,1.1,.82,.3);const f=ring(.088,.016,sun,d*.105,0,.025,g);f.scale.set(1.1,.84,1);box(.02,.02,.2,sun,d*.21,-.01,-.09,g);});box(.05,.02,.025,sun,0,.01,.03,g);}
  h.arms.forEach((a,i)=>{const d=i?1:-1;a.rotation.z=d*.18;cy(.088,.112,.2,print(1,1.4,.5),0,-.08,0,a);cy(.058,.052,.2,skin,0,-.24,0,a);sp(.074,skin,0,-.36,0,a);});
  h.legs.forEach(a=>{const w=std('#ff7f5c');cy(.122,.132,.2,w,0,-.06,0,a);cy(.134,.134,.03,std('#fff6e2'),0,-.15,0,a);cy(.064,.056,.2,skin,0,-.25,0,a);sp(.085,skin,0,-.365,.05,a,.9,.55,1.5);cy(.098,.098,.035,sun,0,-.42,.05,a).scale.z=1.65;const v=ring(.075,.016,std('#e4572e'),0,-.375,.075,a,Math.PI);v.rotation.x=-.5;});return finish(h);},
 /* night: the same small person as at the beach, now in a neon jacket with a light visor and a robot arm */
 street(){const h=frame(.12,.44,.29,.87,1.12),lift=(c,e)=>std(c,{roughness:.45,emissive:e}),skin=lift('#efc09a','#4a3026'),hair=lift('#2a2338','#120d20'),J=lift('#262c5c','#12163a'),K=lift('#15182f','#090b18'),S=lift('#cdd6ff','#353f70'),C=basic(CY),P=basic(PK),Y=basic(YE),b=h.body;
  cy(.225,.31,.44,J,0,.67,0,b);sp(.227,J,0,.885,0,b,1,.5,1);cy(.31,.3,.06,K,0,.44,0,b);{const o=ring(.311,.014,P,0,.475,0,b);o.rotation.x=Math.PI/2;}cy(.19,.215,.13,J,0,.97,-.01,b);{const o=ring(.19,.018,C,0,1.035,-.01,b);o.rotation.x=Math.PI/2;}box(.022,.44,.02,Y,0,.47,.275,b).rotation.x=-.19;[-1,1].forEach(d=>box(.1,.02,.02,C,d*.13,.62,.25,b));
  {const m=tex(canvas(256,256,q=>{q.strokeStyle=CY;q.lineWidth=10;q.beginPath();q.arc(128,128,96,0,7);q.stroke();q.fillStyle=PK;q.font='700 112px "Chakra Petch",Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('FQ',128,134);})),o=add(new THREE.PlaneGeometry(.34,.34),basic('#ffffff',{map:m,transparent:true}),0,.7,-.292,b);o.rotation.set(.2,Math.PI,0,'YXZ');}
  me(h,skin,hair,K);{const q=h.head,m=ring(.055,.014,K,0,-.05,.295,q,Math.PI);m.rotation.z=Math.PI;add(new THREE.CylinderGeometry(.318,.318,.13,40,1,true,-1.15,2.3),lift('#0c1030','#0a1440'),0,.075,.012,q).material.side=THREE.DoubleSide;add(new THREE.CylinderGeometry(.324,.324,.045,40,1,true,-1.05,2.1),basic(CY,{side:THREE.DoubleSide}),0,.08,.012,q);
   [-1,1].forEach(d=>{const e=cy(.105,.105,.08,K,d*.33,.07,-.01,q);e.rotation.z=Math.PI/2;ring(.08,.018,P,d*.375,.07,-.01,q).rotation.y=Math.PI/2;});const o=ring(.36,.024,K,0,.08,-.03,q,Math.PI);o.rotation.x=-.1;}
  h.arms.forEach((a,i)=>{const d=i?1:-1;a.rotation.z=d*.16;if(i){sp(.105,S,0,0,0,a);cy(.05,.05,.12,K,0,-.12,0,a);sp(.062,C,0,-.18,0,a);cy(.072,.058,.14,S,0,-.27,0,a);sp(.072,K,0,-.37,0,a);}else{cy(.09,.085,.32,J,0,-.14,0,a);[-.12,-.18].forEach(y=>{const o=ring(.09,.011,P,0,y,0,a);o.rotation.x=Math.PI/2;});cy(.088,.088,.045,K,0,-.29,0,a);sp(.076,skin,0,-.36,0,a);}});
  h.legs.forEach((a,i)=>{cy(.115,.095,.28,K,0,-.1,0,a);box(.016,.24,.03,C,(i?1:-1)*.105,-.22,0,a);soft(.2,.15,.32,.06,S,0,-.32,.045,a);soft(.205,.045,.325,.015,P,0,-.415,.045,a);});finish(h);glowPad(h,'rgba(0,229,255,.55)','rgba(255,45,149,.22)');return h;},
 };
 return k=>{if(!heroes[k]){const h=heroes[k]=make[k]();heroSet.add(h.g);own.add(h.g);bod.add(h.g);}return heroes[k];};})();
const dayHero='beach',nightHero='street';
const X1=new THREE.Vector3(1,0,0),Y1=new THREE.Vector3(0,1,0);
let steps=0,pace=0;const last=new THREE.Vector3();
/* at the picnic: sit with the legs out, take food, bite, chew and look at the friends */
const DN=new THREE.Vector3(0,-1,0),aim3=new THREE.Vector3(),qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),soften=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const hands={lap:[.2,.56,.3],take:[.12,.6,.5],hold:[.13,.83,.42],mouth:[.05,1.03,.33],wave:[.5,1.25,.12]};
const reach=(arm,side,a,b,k)=>{const e=soften(k);aim3.set(...a.map((n,i)=>n+(b[i]-n)*e));aim3.x=side*(aim3.x-.27);aim3.y-=.86;arm.quaternion.setFromUnitVectors(DN,aim3.normalize());};
const eatAlong=(h,p,dt,t)=>{guest.t+=dt;guest.k=Math.min(1,guest.k+dt*2);const s0=soften(guest.k),seat=room.ride.at,yaw=Math.atan2(.5,2.5),da=Math.atan2(Math.sin(yaw-guest.turn),Math.cos(yaw-guest.turn));p.lerpVectors(guest.from,seat,s0);p.y=-.33*s0+Math.sin(s0*Math.PI)*.35;bod.parent.rotation.y=guest.turn+da*s0;bod.rotation.x=0;
 h.legs.forEach((q,i)=>{q.rotation.set(-1.5*s0,0,(i?1:-1)*.2*s0+Math.sin(t*1.7+i*2)*.03);});
 let s=0,n=0,f=null,cyc=guest.food.reduce((a,f)=>a+f.long+2.4,0);if(guest.t>2.6){guest.e+=dt;s=guest.e%cyc;while(s>guest.food[n].long+2.4){s-=guest.food[n].long+2.4;n++;}f=guest.food[n];}
 let a=hands.lap,b=hands.lap,k=1,tip=0,bitten=0,chew=0,look=Math.sin(t*.6)*.55-.1,nod=0;const held=f&&s>.85&&s<f.long-.1;
 if(f){if(s<.9){b=hands.take;k=s/.9;nod=.28*soften(k);}else if(s<1.7){a=hands.take;b=hands.hold;k=(s-.9)/.8;nod=.28*(1-soften(k));}else if(s<f.long-.8){const u=(s-1.7)%3.3,j=Math.floor((s-1.7)/3.3),stop=f.drink?1.7:1.05;bitten=j+(u>.8?1:0);a=hands.hold;b=hands.mouth;k=u<stop?u/.6:1-(u-stop)/.7;look*=1-soften(k);nod=soften(k)*.1;if(f.drink){tip=soften((u-.5)/.4)*(1-soften((u-1.4)/.4));nod=-tip*.24;}else chew=soften((u-.85)/.2)*(1-soften((u-3)/.3));}else if(s<f.long){bitten=9;a=hands.hold;b=hands.take;k=(s-f.long+.8)/.7;}else{a=hands.take;k=(s-f.long)/.6;}}
 reach(h.arms[1],1,a,b,k);const hi=soften((guest.t-.5)*3)*(1-soften((guest.t-2.3)*3));reach(h.arms[0],-1,hands.lap,hands.wave,hi);if(hi>.01)h.arms[0].rotateZ(Math.sin(t*10)*.3*hi);
 guest.food.forEach(m=>{if(m.g.parent!==h.arms[1]){h.arms[1].add(m.g);m.g.position.set(0,-.39,0);}m.g.visible=m===f&&!!held&&(m.drink||bitten<m.bites||m.g.children.length>m.bits.length);if(m===f)m.bits.forEach((o,j)=>{o.visible=j>=bitten;});});if(held)f.g.quaternion.copy(qa.copy(h.arms[1].quaternion).conjugate()).multiply(qb.setFromAxisAngle(X1,-tip*.8));
 h.head.rotation.set(nod+chew*(.03+Math.sin(t*10.5)*.03),look*(1-hi),chew*Math.sin(t*5.2)*.03);h.head.position.y=h.headY+Math.sin(t*2.2)*.01;};
const heroMove=(t,dt)=>{const h=heroes[dark?nightHero:dayHero],p=bod.parent.position,d=Math.hypot(p.x-last.x,p.z-last.z);last.copy(p);if(!h)return;steps+=Math.min(d,.5)*3.6;pace+=((d>.002?1:0)-pace)*Math.min(1,(dt||.016)*10);
 const a=Math.sin(steps)*pace;h.legs[0].rotation.x=a*.75;h.legs[1].rotation.x=-a*.75;h.arms[0].rotation.x=-a*.7;h.arms[1].rotation.x=a*.7;
 if(!h.rest)h.rest=h.arms.map(a=>a.rotation.z);h.arms.forEach((q,i)=>{q.rotation.y=0;q.rotation.z=h.rest[i];});h.legs.forEach(q=>{q.rotation.y=q.rotation.z=0;});h.head.rotation.z=0;
 if(morph){const w=heroes[morph.worn.has('me')!==!!morph.back?nightHero:dayHero],f=morph.float||0;w.arms.forEach((q,i)=>{q.rotation.set(-.35*f+Math.sin(t*2.6+i)*.12*f,0,w===h||w.rest?((i?1:-1)*(1.15*f+.16)):0);});w.legs.forEach((q,i)=>{q.rotation.set((i?-.35:.3)*f+Math.sin(t*3+i*2)*.14*f,0,0);});w.head.rotation.set(-.12*f,Math.sin(t*1.3)*.25,0);if(morph.back)w.arms[1].rotation.set(-3.02*f,0,.16*(1-f));pace=0;return;}
 if(room.ride&&room.ride.pose){room.ride.pose(h,p,dt||.016,t);pace=0;last.copy(p);return;}
 if(guest.on&&!dark){eatAlong(h,p,dt||.016,t);pace=0;last.copy(p);return;}
 if(seatTwo&&!dark){const r=room.ride&&room.ride.kind==='swing'?room.ride:null;swing.push+=((r?1:0)-swing.push)*Math.min(1,(dt||.016)*(r?.55:1.1));swing.at+=(dt||.016)*2;const w=Math.sin(swing.at)*(.06+swing.push*.56);seatTwo.rotation.x=w;
  if(r){seatTwo.updateWorldMatrix(true,false);seatTwo.getWorldPosition(seatPos);seatTwo.parent.getWorldQuaternion(seatQ);const y=2*Math.atan2(seatQ.y,seatQ.w);hang.set(0,-2.31,0).applyAxisAngle(X1,w).applyAxisAngle(Y1,y);p.copy(seatPos).add(hang);bod.parent.rotation.y=y;bod.rotation.x=w;last.copy(p);const k=Math.cos(swing.at)*swing.push;h.legs.forEach(l=>{l.rotation.x=-1.3-k*.4;});h.arms.forEach((q,i)=>{q.rotation.set(-2.5,0,(i?1:-1)*.3);});h.head.rotation.set(-w*.35,0,0);pace=0;return;}}
 h.head.rotation.x=0;
 {const q=(dark?bots:pets).find(q=>q.happy>0);if(q&&pace<.3){h.arms[1].rotation.x=-1.05+Math.sin(t*8)*.22;h.head.rotation.x=.22;}bod.rotation.x+=((q&&pace<.3?.2:0)-bod.rotation.x)*Math.min(1,(dt||.016)*8);}
 if(dark)glidePose(h,t,dt||.016);
 if(!dark&&brolly.visible)h.arms[1].rotation.set(-2.85,0,.12);
 if(!calm){h.head.position.y=h.headY+Math.sin(t*2.2)*.012;h.head.rotation.y=Math.sin(t*.7)*.16*(1-pace);}
 eatCone(h,t,dt||.016);};
/* what each look changes: which pieces show, their materials, and the lights. The night is only built when somebody asks for it */
const lamps=[hemi,sun,lamp,glow];
const snap=()=>{const list=new Map(),walk=o=>{if(own.has(o))return;list.set(o,[o.visible,o.material]);o.children.forEach(walk);};walk(scene);
 return {list,bg:scene.background,fog:scene.fog,lamps:lamps.map(l=>[l.color.getHex(),l.groundColor&&l.groundColor.getHex(),l.intensity]),glow:glowing.map(m=>m.emissive.getHex())};};
const show=(s,other)=>{
 if(other)other.list.forEach((v,o)=>{if(!s.list.has(o))o.visible=false;});
 s.list.forEach(([v,m],o)=>{o.visible=v;if(m)o.material=m;});
 scene.background=s.bg;scene.fog=s.fog;
 lamps.forEach((l,i)=>{const [c,g,n]=s.lamps[i];l.color.setHex(c);if(l.groundColor)l.groundColor.setHex(g);l.intensity=n;});
 glowing.forEach((m,i)=>m.emissive.setHex(s.glow[i]));};
/* both looks start from the plain room */
const base=snap();let day=null;let night=null,nightDraw=null;
/* by day the shadows also reach the garden and the beach */
const sunAt=on=>{const c=sun.shadow.camera,e=on?16:18,n=2048;sun.position.set(6,12,5).multiplyScalar(on?1:2);Object.assign(c,{left:-e,right:e,top:e,bottom:-e,far:on?40:60});c.updateProjectionMatrix();if(sun.shadow.mapSize.x!==n){sun.shadow.mapSize.set(n,n);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}};
window.setLook=on=>{
 if(play.glide)dropBoard();play.mood=0;
 if(room.ride)room.ride.off();room.pan=null;camHome();skyHome();cone.n=0;if(cone.g)cone.g.visible=false;
 const visited=rings.map(been),from=dark?night:day;
 dark=on;
 if(on){if(night)show(night,from);else{show(base,from);nightDraw=cyber();join(outside);makeBots();makePod();night=snap();}}
 else if(day)show(day,from);else{show(base,from);daytime();day=snap();}
 if(on)seaside.visible=false;else{outside.visible=false;scene.fog=haze;}
 {const h=hero(on?nightHero:dayHero);bod.children.forEach(o=>{if(heroSet.has(o))o.visible=o===h.g;else if(o.isMesh)o.visible=false;});}
 cosy.visible=!on;crew.visible=pod.g.visible=on;sunAt(on);settle(!on);
 room.seen=seen();
 rings.forEach((r,i)=>r.material.color.set(visited[i]?seen():on?edge[room.S[i].id]:'#ff8a3d'));
 document.body.classList.toggle('cy',on);
 drawSigns();
 /* again once the lettering of this look has loaded */
 if(document.fonts)document.fonts.load(on?'700 112px "Chakra Petch"':'600 114px Gabarito').then(drawSigns,()=>{});
};
room.draw=(t,dt)=>{
 signs.forEach(s=>s.tick());heroMove(t,dt);
 if(morph)(morph.back?backMove:morphMove)(t,dt||.016);
 else if(dark){outside.visible=inRoom();ticks.forEach(f=>f(t,dt));if(!calm){botMove(t,dt||.016);podPose(t);}pod.mark.visible=inRoom();nightlife(t,dt||.016);nightDraw();if(inRoom())prepare(dt||.016);}
 else{seaside.visible=inRoom();mini.visible=!seaside.visible;if(!calm){if(seaside.visible)dayTicks.forEach(f=>f(t));lawnTicks.forEach(f=>f(t));}const d=cam.position.length();haze.near=d+16;haze.far=d+78;skyMove(t,dt||.016);boatMove(t,dt||.016);waveMove(t,dt||.016);fishMove(t,dt||.016);campMove(t,dt||.016);seaEnd();if(cone.g)cone.g.visible=cone.n>0&&(!room.ride||room.ride.kind==='ice');R.render(scene,cam);prepare(dt||.016);}
};
setLook(!document.documentElement.classList.contains('light'));
[700,1800,4000].forEach(n=>setTimeout(drawSigns,n));
}
}
