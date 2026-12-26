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
const seen=()=>dark?'#5d6a9c':'#3ec6b8',been=r=>'#'+r.material.color.getHexString()===seen();
/* they grow when seen from far away */
const signSize=()=>inRoom()?Math.max(1.22,Math.min(1.9,37*cam.position.length()/innerHeight)):1.22;
rings.forEach((ring,i)=>{
 const s=room.S[i],k=canvas(1024,176,()=>{}),t=new THREE.CanvasTexture(k);t.anisotropy=R.capabilities.getMaxAnisotropy();
 const o=new THREE.Mesh(new THREE.PlaneGeometry(4,.6875),basic('#ffffff',{map:t,transparent:true,alphaTest:.05,fog:false}));
 let was;
 const draw=()=>{const q=k.getContext('2d'),v=was=been(ring);q.clearRect(0,0,1024,176);q.font=dark?'700 112px "Chakra Petch",Arial,sans-serif':'600 114px Gabarito,Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';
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
 [[CY,-5.2,2.7,4.1,.8],[YE,-5,3,-1.8,.9],[GR,-3.6,3,-4.8,.8],[PK,1,3,-4.6,1.3],[RD,5.2,2.5,-5.2,.9],[CY,1.6,3,1.6,.8]].forEach(([c,x,y,z,i])=>{const l=new THREE.PointLight(c,i,7);l.position.set(x,y,z);scene.add(l);});
 const col={'#8c5a3c':'#2a3052','#6b4430':'#1b2040','#c79a63':'#1c2140','#f2e6d0':'#262c4e','#fbf7ef':'#232949','#6d7f8c':'#2c3357','#4a5864':'#1b2040','#1b1b1f':'#12142a','#26262b':'#1c2042','#3a2a20':'#1a1d38','#7a5c3e':'#1a1d38','#cfd8dc':'#4a5484','#e4572e':'#e8246f','#3ec6b8':'#12c4e0','#f2c14e':'#f2dc12','#ff8a3d':'#ff8a1f','#e9eef0':'#c9d3ff','#fff3e3':'#dfe6ff','#66758a':'#2b3154','#7dbb74':'#1d7a6a','#4b9457':'#0fb58f','#5da862':'#14d1a0','#5fae5a':'#14c896','#4e9a4a':'#0fae84'};
 meshes.forEach(({o,hex})=>{if(o.material.isMeshBasicMaterial||glowing.includes(o.material))return;const m=o.material.clone();if(col[hex])m.color.set(col[hex]);m.roughness=Math.min(m.roughness,.5);
  /* trophies, models and the robot shine a little by themselves, so they stand out at night */
  const lift=m.metalness===.15?.45:bod.getObjectById(o.id)?.3:o.userData.st==='projects'&&!o.userData.edge?.4:0;if(lift){m.emissive.copy(m.color);m.emissiveIntensity=lift;}o.material=m;});
 {const l=new THREE.PointLight('#cfe0ff',.75,3.2);l.position.set(.9,2,.9);scene.add(l);l.position.set(0,2.3,.8);bod.add(l);}
 glowing[0].emissive.set(CY);glowing[1].emissive.set(CY);

 /* dark floor with the neon lights reflected in it */
 const tile=canvas(1024,1024,q=>{q.fillStyle='#05060f';q.fillRect(0,0,1024,1024);
  const at=(x,z)=>[(x+7)/14*1024,(z+7)/14*1024],spot=(x,z,r,c,sx)=>{const [a,b]=at(x,z);q.save();q.translate(a,b);q.scale(sx||1,1);const g=q.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(-r,-r,r*2,r*2);q.restore();};
  q.globalCompositeOperation='lighter';spot(-5.8,4.1,230,'rgba(0,190,230,.45)',.8);spot(-5.7,-1.8,260,'rgba(220,200,0,.36)',.8);spot(-3.6,-5.2,250,'rgba(40,220,130,.36)',1.1);spot(1,-5,270,'rgba(230,20,120,.5)',1.1);spot(5.2,-5.5,190,'rgba(240,40,40,.5)',.8);spot(.3,.3,330,'rgba(0,190,230,.34)');
  q.globalCompositeOperation='source-over';for(let i=0;i<=14;i++){q.fillStyle='rgba(90,120,220,.28)';q.fillRect(i*73.14-1,0,2,1024);q.fillRect(0,i*73.14-1,1024,2);}});
 const dark=new THREE.MeshStandardMaterial({color:'#12152a',roughness:.5});
 floor.material=[dark,dark,new THREE.MeshStandardMaterial({color:'#1a1e38',roughness:.75,emissive:'#ffffff',emissiveMap:tex(tile),emissiveIntensity:.62}),dark,dark,dark];
 floorLines.forEach(m=>m.o.visible=false);
 const panels=canvas(1024,288,(q,w,h)=>{q.fillStyle='#1b2042';q.fillRect(0,0,w,h);for(let x=0;x<w;x+=128){q.fillStyle=x%256?'#1e2449':'#191d3c';q.fillRect(x+3,3,122,h-6);q.fillStyle='#10132a';q.fillRect(x,0,3,h);q.fillStyle='#2b3264';for(let k=0;k<4;k++)q.fillRect(x+12,h-60+k*9,40,3);}q.fillStyle='#10132a';q.fillRect(0,92,w,3);});
 const wall=new THREE.MeshStandardMaterial({color:'#ffffff',map:tex(panels),roughness:.55});
 wallB.material=[dark,dark,dark,dark,wall,dark];wallL.material=[wall,dark,dark,dark,dark,dark];
 /* neon tubes */
 const tube=(w,h,d,c,x,y,z,par)=>box(w,h,d,basic(c,{fog:false}),x,y,z,par);
 tube(14,.06,.06,CY,0,4.26,-6.96);tube(.06,.06,14,PK,-6.96,4.26,0);tube(14,.05,.05,CY,0,.27,-6.9);tube(.05,.05,14,PK,-6.9,.27,0);
 tube(14,.07,.07,PK,0,-.12,7.03);tube(.07,.07,14.1,CY,7.03,-.12,0);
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
 add(new THREE.PlaneGeometry(7.2,1.05),basic('#ffffff',{map:st,transparent:true,fog:false}),1.9,4.98,-7.05,nameSign);
 ticks.push(()=>{nameSign.position.y=(signSize()-1.22)*1.45;});
 [-1.2,5].forEach(x=>box(.08,1.75,.08,dark,x,3.3,-7.15,nameSign));

 /* the city below: towers with lit windows, signs, flying cars and rain */
 const face=canvas(128,512,(q,w,h)=>{q.fillStyle='#0c0e24';q.fillRect(0,0,w,h);for(let y=6;y<h;y+=16)for(let x=8;x<w-8;x+=16){const r=rnd();q.fillStyle=r<.2?'#ffd27a':r<.32?'#63dcff':r<.4?'#ff6fb5':'#151938';q.fillRect(x,y,10,8);}});
 const side=basic('#ffffff',{map:tex(face)}),roof=basic('#141735'),B=[];
 for(let x=-10;x<=10;x++)for(let z=-10;z<=10;z++){const a=x*4.6+(rnd()-.5),b=z*4.6+(rnd()-.5);if(a>-10&&a<10&&b>-10&&b<10)continue;const back=a<-9||b<-9,d=Math.max(Math.abs(a),Math.abs(b));if(rnd()<.12||(a>22&&b>22))continue;B.push([a,b,back?-7+rnd()*8+(d>20?3:0):-15+rnd()*7]);}
 const city=new THREE.InstancedMesh(new THREE.BoxGeometry(3.3,26,3.3),[side,side,roof,roof,side,side],B.length),mt=new THREE.Matrix4(),cc=new THREE.Color();
 B.forEach(([x,z,top],i)=>{city.setMatrixAt(i,mt.makeTranslation(x,top-13,z));const k=.55+rnd()*.45;city.setColorAt(i,cc.setRGB(k,k,k));
  if(rnd()<.34){const c=pick([CY,PK,YE,RD]),h=1.5+rnd()*2.5;if(rnd()<.5)tube(.12,h,.8,c,x+1.72,top-h-.6,z,outside);else tube(.8,h,.12,c,x,top-h-.6,z+1.72,outside);}
  if(rnd()<.3){const c=pick([CY,PK]);[-1.65,1.65].forEach(o=>{tube(3.3,.07,.07,c,x,top,z+o,outside);tube(.07,.07,3.3,c,x+o,top,z,outside);});}});
 outside.add(city);
 const own=tex(face,false,3,1);const under=basic('#ffffff',{map:own});add(new THREE.BoxGeometry(13.6,26,13.6),[under,under,dark,dark,under,under],0,-13.35,0);
 const cars=[];for(let i=0;i<12;i++){const p=new THREE.Group(),along=i%2,lane=pick([8.7,-9,13.4,-13.6,18])*(1),dir=i%4<2?1:-1;outside.add(p);box(.42,.2,.95,dark,0,0,0,p);tube(.36,.07,.04,'#eaffff',0,.07,.49,p);tube(.36,.07,.04,RD,0,.07,-.49,p);tube(.3,.03,.7,pick([CY,PK]),0,-.05,0,p);p.traverse(o=>{o.userData.live=true;});cars.push({p,along,lane,dir,o:rnd()*60,v:4+rnd()*4,y:-3-rnd()*3.5});}
 const carsAt=t=>cars.forEach(c=>{const s=((c.o+t*c.v)%64-32)*c.dir;c.p.position.set(c.along?s:c.lane,c.y,c.along?c.lane:s);c.p.rotation.y=(c.along?Math.PI/2:0)+(c.dir<0?Math.PI:0);});carsAt(0);
 if(!calm){ticks.push(carsAt);
  const N=420,v=new Float32Array(N*6),dr=[];for(let i=0;i<N;i++){let x,z;do{x=-22+rnd()*44;z=-22+rnd()*44;}while(x>-7.6&&x<7.4&&z>-7.6&&z<7.4);dr.push([x,rnd()*24-10,z,14+rnd()*8]);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(v,3));const rain=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#8fb4ff',transparent:true,opacity:.28}));rain.frustumCulled=false;outside.add(rain);
  ticks.push((t,dt)=>{dr.forEach((d,i)=>{d[1]-=d[3]*dt;if(d[1]<-10)d[1]+=22;v.set([d[0],d[1],d[2],d[0],d[1]+.5,d[2]],i*6);});g.attributes.position.needsUpdate=true;});}

 gates.night=gate(outside,(gateAt.night[0]+gateAt.night[1])*Math.SQRT1_2,(gateAt.night[1]-gateAt.night[0])*Math.SQRT1_2,false);

 /* glow around everything bright */
 let main,a,b,W=0,H=0;const RT=(w,h)=>new THREE.WebGLRenderTarget(w,h,{depthBuffer:false});
 const ub={c:{value:null}},uh={c:{value:null},d:{value:new THREE.Vector2()}},uc={c:{value:null},b:{value:null}};
 const bright=pass(ub,'uniform sampler2D c;void main(){vec3 a=texture2D(c,u).rgb;float m=max(a.r,max(a.g,a.b)),l=min(a.r,min(a.g,a.b));gl_FragColor=vec4(a*smoothstep(.62,1.,m)*(.35+.65*(m-l)/max(m,.01)),1.);}');
 const blur=pass(uh,'uniform sampler2D c;uniform vec2 d;void main(){vec3 a=texture2D(c,u).rgb*.2;for(int i=1;i<6;i++){float f=float(i),w=.16*exp(-f*f*.075);a+=(texture2D(c,u+d*f).rgb+texture2D(c,u-d*f).rgb)*w;}gl_FragColor=vec4(a,1.);}');
 const mixed=pass(uc,'uniform sampler2D c,b;void main(){vec3 a=texture2D(c,u).rgb+texture2D(b,u).rgb*.85;vec2 q=u-.5;a*=1.-dot(q,q)*.55;gl_FragColor=vec4(a,1.);}');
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
const gateAt={day:[0,7.8],night:[-3.5,3.8]};
const beds=[[2.6,10.9,.8],[3.6,10,1.05],[8.4,8.1,1],[9.4,7.2,.75],[12.2,5.9,.95],[13,5.2,.7]],shrubs=beds.flatMap(([x,z,k],i)=>[[-x-.1,z+.1,k*.6+.2]].concat(i===2||i===3?[]:[[x+.35,z-.05,k*.57+.2]]));
const onIsle=(x,z)=>{const u=(x-z)*Math.SQRT1_2,v=(x+z)*Math.SQRT1_2;if((v>0?Math.hypot(u/13.4,(v-.3)/10.7):Math.hypot(u/12.6,(v-.3)/9.8))>1||shrubs.some(([a,b,r])=>Math.hypot(u-a,v-b)<r)||room.atTable(x,z)||(x>4.25&&x<6.35&&z>-.85&&z<1.25))return false;if(Math.hypot((u+4.4)/2.8,(v-6.2)/1.65)<1||Math.hypot(u+10.9,v-3.1)<1.4||(Math.abs(u-8.1)<2.25&&Math.abs(v-9.1)<1.05))return false;if(Math.abs(u-7.9)<2.6&&v>2&&v<5.4)return false;if(Math.abs(u-gateAt.day[0])<1.75&&Math.abs(v-gateAt.day[1])<.55)return false;
 return !blocks.some(([id,o])=>{const [a,b]=fromIsle(id,x,z);return a>o[0]-.35&&a<o[1]+.35&&b>o[2]-.35&&b<o[3]+.35;});};
const settle=day=>{Object.keys(isle).forEach(id=>{const g=spots[id];extra[id].visible=day;if(day){const [x,z]=toIsle(id,0,0);g.position.set(x,0,z);g.rotation.y=(isle[id][5]?-Q:Q)+isle[id][4];}else{g.position.set(0,0,0);g.rotation.y=0;}});
 const call=room.S.find(s=>s.id==='contact');call.html=day?call.html.replace('Door, contact','Telephone, contact').replace('Knock knock','Ring ring'):call.html.replace('Telephone, contact','Door, contact').replace('Ring ring','Knock knock');
 room.S.forEach((s,i)=>{const h=day&&isle[s.id]?toIsle(s.id,...homes[i]):homes[i];s.spot[0]=h[0];s.spot[1]=h[1];rings[i].position.x=h[0];rings[i].position.z=h[1];});
 room.walkOn(day?onIsle:null,day?13:6.5,day?2.4:1.9);room.wide=day?29:20;room.setZoom(day?(innerWidth<innerHeight*.8?3.15:1.85):1.4);};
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
/* the gate between the two worlds: a big ring that shows the other world inside */
const gates={},guest={on:false,t:9,e:0,k:0,food:[]};
const views={
 /* seen from the dark room: the sunny island */
 night:q=>{const g=(a,b,l)=>{const k=q.createLinearGradient(0,a,0,b);l.forEach((c,i)=>k.addColorStop(i/(l.length-1),c));return k;},o=(x,y,a,b,c)=>{q.fillStyle=c;q.beginPath();q.ellipse(x,y,a,b,0,0,7);q.fill();};
  q.fillStyle=g(0,290,['#3f9fdc','#8fd0ee','#ffe9bd']);q.fillRect(0,0,512,512);o(350,150,74,74,'rgba(255,240,170,.35)');o(350,150,46,46,'#ffe680');[[130,110,1],[215,190,.65],[430,235,.7]].forEach(([x,y,k])=>[[0,0,44,17],[-26,7,28,12],[28,6,32,13],[4,-12,24,17]].forEach(a=>o(x+a[0]*k,y+a[1]*k,a[2]*k,a[3]*k,'#fffdf5')));
  o(80,300,120,50,'#76b98d');o(470,300,110,38,'#8cc69c');q.fillStyle=g(290,512,['#2f9ec0','#58c3cf']);q.fillRect(0,290,512,222);q.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<16;i++)q.fillRect((i*97)%470,306+i*9,26+i%4*12,3);
  o(262,455,240,84,'#f5dda4');o(262,446,196,60,'#8fc766');
  q.strokeStyle='#96693f';q.lineWidth=17;q.lineCap='round';q.beginPath();q.moveTo(176,440);q.quadraticCurveTo(170,330,214,238);q.stroke();for(let i=0;i<7;i++){const a=-2.9+i*.46+(i>3?.35:0);q.strokeStyle=i%2?'#3f9a55':'#58b368';q.lineWidth=15;q.beginPath();q.moveTo(214,238);q.quadraticCurveTo(214+Math.cos(a)*58,206+Math.sin(a)*34,214+Math.cos(a)*104,248+Math.sin(a)*24);q.stroke();}
  q.fillStyle='#b98350';q.fillRect(288,372,10,70);q.fillRect(384,372,10,70);q.fillStyle='#4fa9a2';q.fillRect(296,408,90,34);q.fillStyle='#e3b968';q.beginPath();q.moveTo(268,378);q.lineTo(341,326);q.lineTo(414,378);q.fill();o(120,440,22,18,'#e4572e');o(120,440,8,18,'#fff6e2');},
 /* seen from the island: the neon city */
 day:q=>{const k=q.createLinearGradient(0,0,0,400);['#0a0b2e','#2a1160','#8c1f86','#ff4fa0'].forEach((c,i)=>k.addColorStop(i/3,c));q.fillStyle=k;q.fillRect(0,0,512,512);q.fillStyle='#ffd9f2';for(let i=0;i<40;i++)q.fillRect((i*131)%512,(i*67)%190,2.5,2.5);q.fillStyle='rgba(255,190,230,.25)';q.beginPath();q.arc(356,150,72,0,7);q.fill();q.fillStyle='#ffe3f4';q.beginPath();q.arc(356,150,50,0,7);q.fill();
  [['#2b1b66',150,46,210],['#15123f',215,58,150],['#0b0c28',285,70,95]].forEach(([c,top,w,d],r)=>{for(let i=-1;i<12;i++){const x=i*w*.94+r*17,h=top+((i*53+r*31)%d);q.fillStyle=c;q.fillRect(x,h,w*.86,400-h);if(r){for(let y=h+10;y<392;y+=14)for(let a=x+7;a<x+w*.76;a+=13)if((a*7+y*3|0)%5<2){q.fillStyle=['#63dcff','#ffd27a','#ff6fb5'][(a+y|0)%3];q.fillRect(a,y,6,7);}if(i%3===0){q.fillStyle=['#00e5ff','#fcee0a','#ff2d95'][(i+r)%3];q.fillRect(x+w*.3,h-22,5,22);}}}});
  q.fillStyle='#0a0a26';q.fillRect(0,392,512,120);q.strokeStyle='#00e5ff';q.lineWidth=3;for(let i=-9;i<10;i++){q.beginPath();q.moveTo(256+i*22,392);q.lineTo(256+i*120,512);q.stroke();}[392,404,422,448,486].forEach(y=>{q.beginPath();q.moveTo(0,y);q.lineTo(512,y);q.stroke();});}
};
const gate=(par,x,z,day)=>{const g=new THREE.Group(),still=grp(0,0,0,g),std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.75},o||{})),Y=1.62;g.position.set(x,0,z);if(!day)g.rotation.y=Math.PI/4;par.add(g);
 const glowC=day?'#8a5cff':'#ffc53a',u={c:{value:tex(canvas(512,512,views[day?'day':'night']))},t:{value:0},k:{value:0},g:{value:new THREE.Color(glowC)}};
 const disk=add(new THREE.CircleGeometry(1.2,72),new THREE.ShaderMaterial({uniforms:u,side:THREE.DoubleSide,vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D c;uniform float t,k;uniform vec3 g;varying vec2 v;void main(){float r=length(v),a=atan(v.y,v.x),e=smoothstep(.66,1.,r);float b=a+e*1.1+k*(1.-r)*5.,w=r*(.96-k*.3)+sin(r*17.-t*3.4)*.011*(.4+r);vec3 o=texture2D(c,vec2(cos(b),sin(b))*w*.5+.5).rgb;float s=.5+.5*sin(a*4.+r*11.-t*3.);o=mix(o,g,e*(.25+.75*s));o+=g*(pow(r,9.)*.5+k*.35);gl_FragColor=vec4(o,1.);}'}),0,Y,0,g);
 const spin=grp(0,Y,0,g),bits=[];
 if(day){
  /* stones with flowers and leaves */
  const st=['#e9dfcc','#d8ccb6','#c9bca6'].map(c=>std(c));for(let i=0;i<20;i++){const a=i/20*Math.PI*2,o=soft(.4,.34,.46,.1,st[i%3],Math.cos(a)*1.4,Y+Math.sin(a)*1.4,0,still);o.rotation.z=a+Math.PI/2+(i%2?.05:-.05);}
  ring(1.215,.035,basic('#b79bff'),0,Y,.06,still);soft(3.3,.2,1.15,.08,st[1],0,.1,0,still);soft(2.5,.16,.8,.07,st[0],0,.26,0,still);
  const leaf=std('#5da862'),leaf2=std('#7cbf6a');[[2.5,12],[.35,7],[-.75,5]].forEach(([a0,n])=>{for(let i=0;i<n;i++){const a=a0+i*.1,o=sp(.13,i%2?leaf:leaf2,Math.cos(a)*(1.5+(i%3)*.07),Y+Math.sin(a)*(1.5+(i%3)*.07),.2+(i%2)*.06,still,1.2,.7,.6);o.rotation.z=a+i;}for(let i=0;i<n/2;i++){const a=a0+.08+i*.2,x=Math.cos(a)*1.52,y=Y+Math.sin(a)*1.52,m=std(['#ff8f6b','#fff6e2','#f5b7b1'][i%3]);for(let j=0;j<5;j++)sp(.055,m,x+Math.cos(j*1.257)*.065,y+Math.sin(j*1.257)*.065,.32,still,1,1,.6);sp(.042,std('#f2c14e'),x,y,.35,still);}});
 }else{
  /* dark metal with warm lights */
  const M=std('#1b2047',{metalness:.5,roughness:.35,emissive:'#0b0e26'}),L=std('#39417e',{metalness:.4,roughness:.35,emissive:'#171b40'}),O=basic('#ff8a1f'),A=basic('#ffd23a');
  ring(1.4,.17,M,0,Y,0,still);ring(1.23,.035,A,0,Y,.05,still);ring(1.575,.022,O,0,Y,.06,still);cy(1.75,1.9,.14,M,0,.07,0,still).scale.z=.62;{const o=ring(1.86,.028,A,0,.05,0,still);o.rotation.x=Math.PI/2;o.scale.y=.62;}
  [-1,1].forEach(d=>{soft(.34,1.5,.5,.08,L,d*1.62,.8,0,still);box(.05,1.1,.02,A,d*1.62,.25,.255,still);box(.36,.06,.52,O,d*1.62,1.5,0,still);});for(let i=0;i<12;i++){const a=i/12*Math.PI*2,o=box(.2,.07,.12,i%3?L:A,Math.cos(a)*1.4,Math.sin(a)*1.4-.035,.14,spin);o.rotation.z=a+Math.PI/2;}
 }
 /* the name of the other world above the ring */
 const word=day?'Night city':'Sunny island',board=canvas(640,176,()=>{}),bt=tex(board);bt.anisotropy=8;const paint=()=>{const q=board.getContext('2d');q.clearRect(0,0,640,176);q.beginPath();if(q.roundRect)q.roundRect(8,8,624,160,day?34:6);else q.rect(8,8,624,160);q.fillStyle=day?'#6a46d9':'#0a0c1e';q.fill();q.lineWidth=10;q.strokeStyle=day?'#fff6e2':'#ffd23a';q.stroke();q.fillStyle=day?'#fff6e2':'#ffd23a';q.font=day?'600 100px Gabarito,Arial,sans-serif':'700 88px "Chakra Petch",Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(word,320,94,570);bt.needsUpdate=true;};paint();if(document.fonts)document.fonts.load(day?'600 100px Gabarito':'700 88px "Chakra Petch"').then(paint,()=>{});
 const sign=grp(0,Y+1.98,.1,g);add(new THREE.PlaneGeometry(2.5,.6875),basic('#ffffff',{map:bt,transparent:true}),0,0,.05,sign);box(2.42,.6,.06,day?std('#54379f'):std('#12163a'),0,-.3,0,sign);[-1,1].forEach(d=>box(.07,.5,.07,day?std('#b98350'):std('#39417e'),d*.8,Y+1.3,0,still));
 /* a soft light on the floor in front, and sparks that fly around the ring */
 const pool=add(new THREE.PlaneGeometry(4.2,3),basic('#ffffff',{map:tex(canvas(128,128,q=>{const k=q.createRadialGradient(64,64,4,64,64,64);k.addColorStop(0,day?'rgba(138,92,255,.6)':'rgba(255,190,60,.75)');k.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=k;q.fillRect(0,0,128,128);})),transparent:true,depthWrite:false,blending:day?THREE.NormalBlending:THREE.AdditiveBlending}),0,.085,1,g);pool.rotation.x=-Math.PI/2;
 const pad=add(new THREE.RingGeometry(.5,.66,40),basic(glowC,{transparent:true,opacity:.95}),0,.095,1.35,g);pad.rotation.x=-Math.PI/2;
 for(let i=0;i<16;i++)bits.push([sp(.03+(i%3)*.012,basic(['#ffffff',glowC,day?'#ff7ac8':'#ff8a1f'][i%3]),0,0,0,g),i*2.4,.5+(i%5)*.16]);
 join(still);still.traverse(o=>{if(o.isMesh&&!o.material.isMeshBasicMaterial)o.castShadow=o.receiveShadow=day;});g.traverse(o=>{o.userData.live=true;});
 const R2=Math.SQRT1_2,[gu,gv]=gateAt[day?'day':'night'],at=v=>[(gu+gv+v)*R2,(gv+v-gu)*R2],me={g,u,mid:new THREE.Vector3(...[at(0)[0],Y-.55,at(0)[1]]),spot:at(1.35),Y,tick(t,dt){u.t.value=t;spin.rotation.z=-t*.35;sign.position.y=Y+1.98+Math.sin(t*1.6)*.04;const k=1+Math.sin(t*3)*.08;pad.scale.set(k,k,k);
  bits.forEach(([o,a,v],i)=>{const s=a+t*v,r=1.38+Math.sin(t*1.3+i)*.2;o.position.set(Math.cos(s)*r,Y+Math.sin(s)*r,.28+Math.sin(t*2+i*2)*.14);});}};
 /* a click on it walks there and jumps in */
 const area2=add(new THREE.CylinderGeometry(1.6,1.6,.5,24),new THREE.MeshBasicMaterial({visible:false}),0,Y,0,g);area2.rotation.x=Math.PI/2;area2.userData={live:true,run:()=>jump(),spot:me.spot,on:()=>inRoom()&&dark!==day};room.picks.push(area2);
 me.tick(0,0);return me;};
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
  const m=basic('#ffffff',{transparent:true,opacity:.7,depthWrite:false}),o=live(add(geoOf(P,I),m,x,SEA+.04,z,W));dayTicks.push(t=>{const s=(t*.16+k)%1;o.scale.set((1.09-s*.09)*WIDE,1,1.09-s*.09);m.opacity=.75*Math.sin(s*Math.PI);});};


 /* water: light near the beach, deeper further out, with slow ripples */
 {const P=[],C=[],I=[],n=72,k=34,c=new THREE.Color(),stops=[[0,'#a9dcdc'],[16.3,'#a9dcdc'],[19.5,'#80c3d1'],[28,'#5da5c4'],[60,'#4a8db3'],[170,'#6aa5c6']].map(([r,h])=>[r,new THREE.Color(h)]);
  for(let j=0;j<=k;j++){const r=170*Math.pow(j/k,1.7);for(let i=0;i<n;i++){const a=i/n*Math.PI*2;P.push(Math.cos(a)*r,0,Math.sin(a)*r);const d=r*Math.hypot(Math.cos(a)/WIDE,Math.sin(a))/wob(Math.atan2(Math.sin(a),Math.cos(a)/WIDE));let q=1;while(q<stops.length-1&&d>stops[q][0])q++;c.copy(stops[q-1][1]).lerp(stops[q][1],Math.min(1,Math.max(0,(d-stops[q-1][0])/(stops[q][0]-stops[q-1][0]))));C.push(c.r,c.g,c.b);
    if(j<k){const u=j*n+i,v=j*n+(i+1)%n;I.push(u,v,u+n,v,v+n,u+n);}}}
  live(add(geoOf(P,I,C),new THREE.MeshBasicMaterial({vertexColors:true}),0,SEA,0,W));
  const t=tex(canvas(512,512,q=>{q.strokeStyle='#ffffff';q.lineCap='round';for(let i=0;i<46;i++){const x=40+rnd()*432,y=20+rnd()*472,l=10+rnd()*24;q.globalAlpha=.35+rnd()*.65;q.lineWidth=2.5+rnd()*2.5;q.beginPath();q.moveTo(x-l,y);q.quadraticCurveTo(x-l/2,y-6,x,y);q.quadraticCurveTo(x+l/2,y+6,x+l,y);q.stroke();}}),false,26,26);t.anisotropy=4;
  const o=live(add(new THREE.PlaneGeometry(340,340),basic('#ffffff',{map:t,transparent:true,opacity:.26,depthWrite:false}),0,SEA+.02,0,W));o.rotation.x=-Math.PI/2;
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
 boat(-22,8.6,'#e4572e',null,0);boat(-25,-5,'#3b5878','#fbf7ef',1);boat(26,-1.5,'#e4572e','#fbf7ef',3.4);boat(-8,-31,'#3b5878','#f2c14e',2);

 /* the Penang Bridge */
 {const z=-19,y=.75,pale=dm('#f2e6d0'),road=dm('#66758a');box(112,.26,1.9,pale,-41,y,z,W);box(112,.03,1.5,road,-41,y+.26,z,W);[-.86,.86].forEach(d=>box(112,.16,.08,pale,-41,y+.26,z+d,W));
  for(let x=14;x>-96;x-=4)if(x<-28||x>-9)[-.6,.6].forEach(d=>add(new THREE.CylinderGeometry(.2,.24,2.8,8),pale,x,y-1.4,z+d,W));
  const rod=(a,b)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),o=add(new THREE.CylinderGeometry(.03,.03,A.distanceTo(B),4),dm('#fbf7ef'),0,0,0,W);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.sub(A).normalize());};
  [-24,-13].forEach(x=>{[-1.05,1.05].forEach(d=>{box(.5,10.4,.42,pale,x,SEA-.3,z+d,W);for(let i=1;i<7;i++)[-1,1].forEach(q=>rod([x,8-(6-i)*.34,z+d],[x+q*i*.88,y+.3,z+d*.84]));});box(.42,.4,2.1,pale,x,7.2,z,W);box(.42,.4,2.1,pale,x,3.6,z,W);box(1.5,.7,3.3,dm('#dccdb2'),x,SEA-.2,z,W);});
  ['#e4572e','#fbf7ef','#f2c14e','#3ec6b8'].forEach((c,i)=>{const g=group(0,y+.3,z+(i%2?.38:-.38));box(.62,.17,.32,dm(c),0,.04,0,g);box(.34,.14,.28,dm('#26364a'),-.03,.21,0,g);live(g);const d=i%2?1:-1,p=t=>{g.position.x=d*(((i*13+t*2.6)%58)-29)-15;};p(0);dayTicks.push(p);});}

 /* the hills of Penang island, with a row of old town houses by the water */
 const hill=(x,z,r,h,c,par)=>{const g=new THREE.SphereGeometry(1,40,28),v=g.attributes.position;for(let i=0;i<v.count;i++){const a=v.getX(i),b=v.getZ(i),k=1+.07*Math.sin(a*4+x)*Math.cos(b*3.4+z);v.setXYZ(i,a*k,v.getY(i)*k,b*k);}g.computeVertexNormals();const o=add(g,dm(c),x,SAND,z,par);o.scale.set(r,h,r*.85);return o;};
 {const g=group(23,0,-21);g.scale.set(1,1,1);const a=land(8.6,8.9,-.5,-.9,'#86ad66',g),b=land(9.6,11,-.85,SEA-.5,'#e9c793',g);a.scale.z=b.scale.z=.8;
  hill(1.5,-3.2,5,6.2,'#5f9d62',g);hill(-3.6,-2.6,3.6,3.7,'#6fab69',g);hill(5.2,-1.2,3,3.4,'#67a465',g);
  ['#f2e6d0','#f2c14e','#fbf7ef','#7fc4bd','#f2e6d0','#f0a77f'].forEach((c,i)=>{const x=-5.4+i*1.42,h=1.25+(i%3)*.22,q=group(x,-.5,3.1+Math.sin(i)*.12,g);box(1.3,h,1.3,dm(c),0,0,0,q);const f=add(new THREE.CylinderGeometry(.0001,.98,.62,4,1),cut('#c9532f'),0,h+.31,0,q);f.rotation.y=Math.PI/4;[-.34,0,.34].forEach(a=>box(.2,.34,.03,dm('#3b5878'),a,h-.55,.66,q));box(1.3,.05,.34,dm('#fffaf0'),0,.56,.8,q);[-.34,.34].forEach(a=>box(.3,.42,.03,dm('#8a5a3a'),a,.02,.66,q));});
  [[-6.6,1.2],[3.9,2.9],[5.2,2.2],[-7.1,-.4],[6.4,.8]].forEach(([x,z])=>tree(x,z,.75,-.5,g));
  /* lighthouse */
  [[.62,.55,'#fffdf7'],[.55,.48,'#e4572e'],[.48,.41,'#fffdf7'],[.41,.35,'#e4572e']].forEach(([p,q,c],i)=>add(new THREE.CylinderGeometry(q,p,.95,14),dm(c),-8,-.5+.47+i*.95,2.7,g));add(new THREE.CylinderGeometry(.27,.27,.42,10),dm('#fff2b8',{emissive:'#ffdf7a',emissiveIntensity:.5}),-8,3.5,2.7,g);add(new THREE.ConeGeometry(.46,.5,12),dm('#c9431f'),-8,3.95,2.7,g);}
 [[-38,-46,14,8,'#6fa58c'],[-56,-46,15,6,'#7bb09a'],[4,-56,17,6.5,'#7bb09a'],[27,-52,16,10,'#6fa58c'],[48,-46,14,7,'#7bb09a'],[62,-20,11,5,'#7bb09a'],[-68,-14,11,5,'#7bb09a']].forEach(([x,z,r,h,c])=>{hill(x,z,r,h,c,W).position.y=SEA;});

 /* sky life: clouds and gulls */
 const cloudM=new THREE.MeshLambertMaterial({color:'#ffffff',emissive:'#dbe9f2',emissiveIntensity:.35});
 [[-30,6,-27,1.1],[-8,7.5,-34,1.4],[16,7,-31,1.2],[38,8,-34,1.4]].forEach(([x,y,z,s],i)=>{const g=group(x,y,z);g.scale.setScalar(s);[[0,0,0,1.15],[1.15,-.18,.1,.85],[-1.2,-.2,.05,.8],[.5,.42,-.15,.8],[-.55,.32,.1,.72],[2,-.35,0,.5],[-2,-.36,0,.45]].forEach(([a,b,c,r])=>{add(new THREE.SphereGeometry(r,16,12),cloudM,a,b,c,g).scale.y=.72;});live(g);
  /* the two near clouds only sway, so they never drift in front of the room */
  dayTicks.push(t=>{g.position.x=z>0?x+Math.sin(t*.12+i)*1.4:((x+44+t*(.32+i*.03))%88)-44;});});
 for(let i=0;i<3;i++){const g=group(0,0,0),m=basic('#ffffff',{side:THREE.DoubleSide}),L=add(tri([0,0,.14],[0,0,-.14],[-.62,0,-.1]),m,0,0,0,g),Q=add(tri([0,0,.14],[.62,0,-.1],[0,0,-.14]),m,0,0,0,g);live(g,true);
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
  const bb=group(2.3,.3,6.7,garden),skin=group(0,0,0,bb),toy={u:2.3,v:6.7,y:0,a:0,b:0,c:0};['#e4572e','#fffaf0','#f2c14e','#fffaf0','#4fa9a2','#fffaf0'].forEach((c,i)=>add(new THREE.SphereGeometry(.3,8,18,i*Math.PI/3,Math.PI/3),std(c,{roughness:.45}),0,0,0,skin));shady(skin);live(skin);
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
   left-=dt;if(left<0&&!pets.some(q=>q.happy))nextStage();
   trio.forEach((q,i)=>{const du=mu-q.u,dv=mv-q.v,d=Math.hypot(du,dv);let want=0,aim=null,sit=false,lie=false,nose=false;q.left-=dt;if(q.left<0&&!q.near)own1(q);const mood=q.job;q.bored=Math.max(0,q.bored-dt);q.near=!riding&&!q.bored&&d<(q.near?2.6:2);
    /* after a few seconds without a pat they get up and play on */
    q.seen=q.near&&!q.happy?q.seen+dt:0;if(q.seen>6+q.k*1.5){q.seen=0;q.bored=10;q.near=false;q.going=false;q.rest=0;}q.happy=Math.max(0,q.happy-dt);q.cool=Math.max(0,q.cool-dt);q.re-=dt;
    const to=(u,v,gap)=>{const e=Math.hypot(u-q.u,v-q.v);if(e<gap){q.way=[];return true;}if(q.re<=0||!q.way.length){q.way=route(q.u,q.v,u,v);q.re=.35;}return false;};
    if(q.near){sit=true;q.way=[];turn(q,Math.atan2(du,dv),dt*7);if(q.happy>0&&d>1.05){const a=q.u+du/d*dt*1.1,b=q.v+dv/d*dt*1.1;if(okay(a,b)){q.u=a;q.v=b;}}if(q.happy>0&&Math.random()<dt*3.4)heart(q);}
    else if(mood==='picnic'){if(to(...spots2[i],.3)){sit=true;aim=Math.atan2(7.9-q.u,3.6-q.v);}else want=2;}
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
 {const g=group(7.9,0,3.9,garden);g.rotation.y=-.12;const o=add(new THREE.BoxGeometry(2.9,.03,2.1),std('#ffffff',{map:tex(canvas(256,192,(q,w,h)=>{q.fillStyle='#fff6e2';q.fillRect(0,0,w,h);q.globalAlpha=.55;q.fillStyle='#e4572e';for(let i=0;i<8;i+=2)q.fillRect(i*32,0,32,h);for(let i=0;i<6;i+=2)q.fillRect(0,i*32,w,32);}))}),0,.0,0,g);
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
 {const g=group(-10.9,0,3.1,garden),cr=std('#fff6e2'),te=std('#4fa9a2'),re=std('#e4572e');g.rotation.y=.55;box(1.7,.75,.85,cr,0,.42,0,g);box(1.74,.16,.89,te,0,.5,0,g);box(1.86,.08,1.02,wood,0,1.17,0,g);
  [-.55,.55].forEach(x=>{const w=add(new THREE.TorusGeometry(.32,.05,10,28),ink2,x,.37,.5,g);w.scale.z=.8;ball(.07,re,x,.37,.5,g);for(let i=0;i<3;i++){const o=add(new THREE.CylinderGeometry(.016,.016,.62,6),cr,x,.37,.5,g);o.rotation.z=i*Math.PI/3;}});
  add(new THREE.CylinderGeometry(.035,.035,1.5,10),cr,0,1.95,-.1,g);for(let i=0;i<10;i++)add(new THREE.ConeGeometry(1.3,.5,2,1,true,i*Math.PI/5,Math.PI/5),dm(i%2?'#fffdf7':'#4fa9a2',{side:THREE.DoubleSide}),0,2.75,-.1,g);ball(.07,re,0,3.02,-.1,g);
  [['#f5b7b1',-.6],['#fff6e2',-.36],['#8c5a3c',-.12]].forEach(([k,x])=>{const o=add(new THREE.ConeGeometry(.08,.24,14),std('#d9a05b'),x,1.36,.22,g);o.rotation.x=Math.PI;ball(.1,std(k),x,1.53,.22,g);});box(.62,.05,.16,wood,-.36,1.26,.22,g);box(.5,.24,.4,te,.45,1.25,0,g);
  const sg=add(new THREE.PlaneGeometry(1.1,.3),std('#ffffff',{map:tex(canvas(440,120,(q,w,h)=>{q.fillStyle='#e4572e';q.fillRect(0,0,w,h);q.fillStyle='#fff6e2';q.font='700 74px Gabarito,Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('Ice cream',w/2,h/2+4);}))}),0,.9,.431,g);shady(g);sg.castShadow=false;}
 /* two swings, one with a child on it */
 {const g=group(8.1,0,9.1,W),re=std('#e4572e'),cr=std('#fff6e2'),rope=std('#b98f5a');g.rotation.y=-.18;const rod=(a,b,r,m,par)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),o=add(new THREE.CylinderGeometry(r,r,A.distanceTo(B),12),m,0,0,0,par);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.sub(A).normalize());};
  [-1.75,1.75].forEach(x=>{[-.8,.8].forEach(z=>rod([x*1.06,0,z],[x,2.6,0],.075,re,g));rod([x*1.03,1.05,-.48],[x*1.03,1.05,.48],.05,cr,g);});rod([-1.95,2.6,0],[1.95,2.6,0],.085,cr,g);shady(g);
  const seat=x=>{const p=group(x,2.55,0,g),h=group(0,0,0,p);[-.36,.36].forEach(d=>rod([d,0,0],[d,-1.95,0],.018,rope,h));box(.86,.07,.36,wood,0,-1.99,0,h);shady(h);live(h);return p;},one=seat(-.82),two=seat(.82);
  const kid=person(one,0,0,0,.92,'tails','#e8b48c','#4a2f22');kid.g.position.y=-1.94;done(kid);[kid.L,kid.R].forEach((a,i)=>a.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),new THREE.Vector3((i?1:-1)*.4,.9,.06).normalize()));
  dayTicks.push(t=>{const s=Math.sin(t*1.9);one.rotation.x=s*.5;kid.head.rotation.x=-s*.18;kid.head.rotation.y=Math.sin(t*.5)*.25;const c=Math.cos(t*1.9);kid.shins.forEach((q,i)=>{q.rotation.x=-c*.55-.05+i*.06;});kid.tails.forEach(q=>{q.rotation.x=c*.5;});blink(kid,t,3);});seatTwo=two;}
 /* on the home page only this small island shows, on the plain blue */
 {const g=group(0,0,0,mini);g.rotation.y=Q;const a=land(10.2,10.4,LAWN,-.5,'#86ad66',g),b=land(10.7,11.2,-.45,-1.3,'#e9c793',g);[a,b].forEach(o=>{o.scale.set(1.24,1,1.03);o.position.z=-.9;});}
 gates.day=gate(W,...gateAt.day,true);
 dayTicks.concat(lawnTicks).forEach(f=>f(0));
 cosy.remove(mini);join(mini);join(seaside);join(cosy);cosy.add(mini);
 /* cut edges stay crisp, everything else is smooth */
 seaside.traverse(o=>{if(o.isMesh&&crisp.has(o.material)){const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.deleteAttribute('normal');g.computeVertexNormals();o.geometry=g;}});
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
/* travel: jump into the gate, and the new world opens out of the ring until it fills the screen */
let warp=null,grab=null;
const here=()=>gates[dark?'night':'day'];
room.solid=(x,z)=>dark&&inRoom()&&Math.abs((x-z)*SQ-gateAt.night[0])<1.95&&Math.abs((x+z)*SQ-gateAt.night[1])<.6;
const opening=(x,y,r0,colors,change,ready)=>{room.travelled=true;const w=innerWidth,h=innerHeight,q=Math.min(devicePixelRatio||1,1.5),c=canvas(Math.round(w*q),Math.round(h*q),()=>{}),old=canvas(c.width,c.height,k=>k.drawImage(R.domElement,0,0,c.width,c.height)),k2=c.getContext('2d');
 c.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';R.domElement.parentNode.appendChild(c);const far=Math.hypot(Math.max(x,w-x),Math.max(y,h-y))*1.16;
 const paint=(k,t)=>{k2.setTransform(q,0,0,q,0,0);k2.globalCompositeOperation='source-over';k2.globalAlpha=1;k2.clearRect(0,0,w,h);const z=1+k*k*.55;k2.save();k2.translate(x,y);k2.scale(z,z);k2.rotate(k*k*.12);k2.translate(-x,-y);k2.drawImage(old,0,0,w,h);k2.restore();if(k<=0)return;
  const r=r0+(far-r0)*Math.pow(k,2.1),edge=()=>{k2.beginPath();for(let i=0;i<=90;i++){const a=i/90*Math.PI*2,m=r*(1+k*(1-k)*(.16*Math.sin(a*5+t*5)+.1*Math.sin(a*9-t*7)));k2.lineTo(x+Math.cos(a)*m,y+Math.sin(a)*m);}k2.closePath();};
  k2.globalCompositeOperation='destination-out';edge();k2.fill();k2.globalCompositeOperation='source-over';
  [[60,.16,0],[34,.28,1],[16,.6,0],[5,1,2]].forEach(([l,a,i])=>{edge();k2.lineWidth=l;k2.globalAlpha=a;k2.strokeStyle=colors[i];k2.stroke();});
  /* streaks of light that turn around the opening */
  k2.lineCap='round';for(let i=0;i<34;i++){const a=i*2.399+t*(2.2+i%3),m=r*(1.05+(i*37%50)/90)+8;k2.globalAlpha=.75*(1-k*.6);k2.lineWidth=2+i%4;k2.strokeStyle=colors[i%3];k2.beginPath();k2.arc(x,y,m,a,a+.22+(i%5)*.07);k2.stroke();}};
 paint(0,0);change();let n=0,start=0,told=false;const step=now=>{if(n++<4){start=now;requestAnimationFrame(step);return;}if(!told){told=true;ready();}const k=(now-start)/1500;if(k>=1||!inRoom()){c.remove();return;}paint(Math.max(.0001,k),now/1000);requestAnimationFrame(step);};requestAnimationFrame(step);};
const tints=()=>dark?['#8a5cff','#ff2d95','#ffffff']:['#ffc53a','#ff8a1f','#ffffff'];
const onScreen=v=>{const p=v.clone().project(cam);return [(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight];};
const wide=()=>dark?1.4:innerWidth<innerHeight*.8?3.15:1.85;
const hello=()=>room.toast(dark?'Welcome to the night city':'Welcome to the sunny island');
const landed=()=>{const p=bod.parent,s=here().spot;p.position.set(s[0],0,s[1]);p.scale.setScalar(1);p.rotation.y=Math.PI/4;bod.rotation.x=0;last.copy(p.position);here().u.k.value=0;warp=null;room.ride=null;};
const jump=()=>{if(warp||!inRoom())return;if(room.ride)room.ride.off();room.face=null;
 if(calm){window.swapLook();landed();hello();return;}
 const p=bod.parent;warp={step:'in',t:0,from:p.position.clone(),turn:p.rotation.y};room.ride={kind:'warp',at:here().mid,off(){if(!inRoom()&&warp){gates.night&&(gates.night.u.k.value=0);gates.day&&(gates.day.u.k.value=0);landed();room.setZoom(wide());}}};room.setZoom(.8);};
const warpMove=dt=>{const w=warp,p=bod.parent,g=here();w.t+=dt;
 if(w.step==='in'){const k=Math.min(1,w.t/1.15),e=k*k*(3-2*k);p.position.lerpVectors(w.from,g.mid,e);p.position.y=Math.sin(Math.min(1,k*1.15)*Math.PI/2)*g.mid.y+Math.sin(k*Math.PI)*.35;p.scale.setScalar(1-.88*Math.pow(k,3));p.rotation.y+=dt*(1+k*k*22);g.u.k.value=k*k;
  if(k===1){w.step='wait';grab=()=>{const c=g.mid.clone();c.y=g.Y;const [x,y]=onScreen(c),e2=c.clone();e2.y+=1.2;const r=Math.hypot(...onScreen(e2).map((n,i)=>n-[x,y][i]));g.u.k.value=0;
   opening(x,y,r,tints(),()=>{window.swapLook();const n=here();w.zoom=wide();room.setZoom(.8);room.ride.at=n.mid;room.cut=true;p.position.copy(n.mid);last.copy(p.position);},()=>{w.step='out';w.t=0;});};}}
 else if(w.step==='out'){const k=Math.min(1,Math.max(0,w.t-.35)/.85),n=here(),s=n.spot;p.position.set(n.mid.x+(s[0]-n.mid.x)*k,n.mid.y*(1-k*k)+Math.sin(k*Math.PI)*.45,n.mid.z+(s[1]-n.mid.z)*k);p.scale.setScalar(Math.min(1,.12+k*1.5));p.rotation.y=Math.PI/4+(1-k)*(1-k)*9;if(w.t>.5&&w.zoom){room.setZoom(w.zoom);w.zoom=0;}if(k===1){if(w.zoom)room.setZoom(w.zoom);landed();hello();}}};
/* the sun and moon button in the room opens the other world from where the visitor stands */
window.warpLook=()=>{if(calm||!inRoom()||!bod.parent)return false;if(warp||grab)return true;const c=bod.parent.position.clone();c.y+=.7;grab=()=>{const [x,y]=onScreen(c);opening(x,y,6,tints(),window.swapLook,hello);};return true;};
room.act=limit=>{if(!inRoom()||warp)return null;if(room.ride)return room.ride.kind==='picnic'?{id:'leave',label:'Leave the <b>picnic</b>',run:room.ride.off}:{id:'off',label:'Get off the <b>swing</b>',run:room.ride.off};
 const p=bod.parent.position,u=(p.x-p.z)*SQ,v=(p.x+p.z)*SQ,all=[],g=here();
 if(g){const [a,b]=gateAt[dark?'night':'day'],d=Math.min(Math.hypot(p.x-g.spot[0],p.z-g.spot[1]),Math.max(0,Math.hypot(Math.max(0,Math.abs(u-a)-1.6),v-b)-.4));if(d<1.3)all.push({id:'gate',d:d+.6,label:`Jump to the <b>${dark?'sunny island':'night city'}</b>`,run:jump});}
 if(!dark&&!calm&&seatTwo){pets.filter(q=>(q.near||Math.hypot(q.u-u,q.v-v)<1.6)&&!q.happy).forEach(q=>{const d=Math.hypot(q.u-u,q.v-v);if(d<2.3)all.push({id:q.name,d,label:`Pet the <b>${q.name}</b>`,run:()=>petIt(q)});});
  const s=Math.hypot(seatAt[0]-u,seatAt[1]-v);if(s<2.3)all.push({id:'swing',d:s,label:'Ride the <b>swing</b>',run:rideOn});
  const e=Math.hypot(Math.max(0,Math.abs(u-7.9)-2.6),Math.max(0,Math.abs(v-3.7)-1.7));if(e<1)all.push({id:'picnic',d:e+.4,label:'Join the <b>picnic</b>',run:joinIn});}
 all.sort((a,b)=>a.d-b.d);return all[0]&&all[0].d<limit+.6?all[0]:null;};
const own=new Set([...rings,outside,seaside,cosy,...Object.values(extra)]);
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
 if(warp){const k=Math.min(1,warp.t*3);h.arms.forEach((q,i)=>{q.rotation.set(-2.6*k,0,(i?1:-1)*.5);});h.legs.forEach((q,i)=>{q.rotation.x=(i?-.9:.5)*k;});pace=0;return;}
 if(guest.on&&!dark){eatAlong(h,p,dt||.016,t);pace=0;last.copy(p);return;}
 if(seatTwo&&!dark){const r=room.ride&&room.ride.kind==='swing'?room.ride:null;swing.push+=((r?1:0)-swing.push)*Math.min(1,(dt||.016)*(r?.55:1.1));swing.at+=(dt||.016)*2;const w=Math.sin(swing.at)*(.06+swing.push*.56);seatTwo.rotation.x=w;
  if(r){seatTwo.updateWorldMatrix(true,false);seatTwo.getWorldPosition(seatPos);seatTwo.parent.getWorldQuaternion(seatQ);const y=2*Math.atan2(seatQ.y,seatQ.w);hang.set(0,-2.31,0).applyAxisAngle(X1,w).applyAxisAngle(Y1,y);p.copy(seatPos).add(hang);bod.parent.rotation.y=y;bod.rotation.x=w;last.copy(p);const k=Math.cos(swing.at)*swing.push;h.legs.forEach(l=>{l.rotation.x=-1.3-k*.4;});h.arms.forEach((q,i)=>{q.rotation.set(-2.5,0,(i?1:-1)*.3);});h.head.rotation.set(-w*.35,0,0);pace=0;return;}}
 h.head.rotation.x=0;
 {const q=pets.find(q=>q.happy>0);if(q&&!dark&&pace<.3){h.arms[1].rotation.x=-1.05+Math.sin(t*8)*.22;h.head.rotation.x=.22;}bod.rotation.x+=((q&&!dark&&pace<.3?.2:0)-bod.rotation.x)*Math.min(1,(dt||.016)*8);}
 if(calm)return;h.head.position.y=h.headY+Math.sin(t*2.2)*.012;h.head.rotation.y=Math.sin(t*.7)*.16*(1-pace);};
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
const sunAt=on=>{const c=sun.shadow.camera,e=on?10:18,n=2048;sun.position.set(6,12,5).multiplyScalar(on?1:2);Object.assign(c,{left:-e,right:e,top:e,bottom:-e,far:on?40:60});c.updateProjectionMatrix();if(sun.shadow.mapSize.x!==n){sun.shadow.mapSize.set(n,n);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}};
window.setLook=on=>{
 if(room.ride)room.ride.off();
 const visited=rings.map(been),from=dark?night:day;
 dark=on;
 if(on){if(night)show(night,from);else{show(base,from);nightDraw=cyber();join(outside);night=snap();}}
 else if(day)show(day,from);else{show(base,from);daytime();day=snap();}
 if(on)seaside.visible=false;else{outside.visible=false;scene.fog=haze;}
 {const h=hero(on?nightHero:dayHero);bod.children.forEach(o=>{if(heroSet.has(o))o.visible=o===h.g;else if(o.isMesh)o.visible=false;});}
 cosy.visible=!on;sunAt(on);settle(!on);
 room.seen=seen();
 rings.forEach((r,i)=>r.material.color.set(visited[i]?seen():on?edge[room.S[i].id]:'#ff8a3d'));
 document.body.classList.toggle('cy',on);
 drawSigns();
 /* again once the lettering of this look has loaded */
 if(document.fonts)document.fonts.load(on?'700 112px "Chakra Petch"':'600 114px Gabarito').then(drawSigns,()=>{});
};
room.draw=(t,dt)=>{
 signs.forEach(s=>s.tick());if(warp)warpMove(dt||.016);heroMove(t,dt);if(!calm&&inRoom()&&here())here().tick(t,dt);
 if(dark){outside.visible=inRoom();ticks.forEach(f=>f(t,dt));nightDraw();}
 else{seaside.visible=inRoom();mini.visible=!seaside.visible;if(!calm){if(seaside.visible)dayTicks.forEach(f=>f(t));lawnTicks.forEach(f=>f(t));}const d=cam.position.length();haze.near=d+16;haze.far=d+78;R.render(scene,cam);}
 if(grab){const f=grab;grab=null;f();}
};
setLook(!document.documentElement.classList.contains('light'));
[700,1800,4000].forEach(n=>setTimeout(drawSigns,n));
}
}
