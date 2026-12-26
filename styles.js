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
const ticks=[];
/* full screen pass */
const flat=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),qs=new THREE.Scene();quad.frustumCulled=false;qs.add(quad);
const pass=(u,fs)=>new THREE.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;'+fs});
const blit=(m,to)=>{quad.material=m;R.setRenderTarget(to);R.render(qs,flat);};
const fonts=(url,list)=>{head(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${url}&display=swap">`);setTimeout(()=>Promise.all(list.map(f=>document.fonts.load(f))).then(room.remeasure,()=>{}),600);setTimeout(room.remeasure,2500);};

const CY='#00e5ff',PK='#ff2a8a',YE='#fcee0a',RD='#ff3b3b',GR='#4dff9d',NIGHT='#0a0c1e';
/* section names as signs, fixed flat on the wall (or above the table) so they follow its angle */
const edge={about:CY,awards:YE,projects:CY,experience:GR,music:PK,contact:RD},poles=[],signs=[],picksSign=[];
let dark=false;
const lin=c=>'#'+new THREE.Color(c).convertSRGBToLinear().getHexString(),daySeen=lin('#4f9496');
const seen=()=>dark?'#5d6a9c':daySeen,been=r=>'#'+r.material.color.getHexString()===seen();
/* they grow when seen from far away */
const signSize=()=>inRoom()?Math.max(1.22,Math.min(1.9,37*cam.position.length()/innerHeight)):1.22;
rings.forEach((ring,i)=>{
 const s=room.S[i],k=canvas(1024,176,()=>{}),t=new THREE.CanvasTexture(k);t.anisotropy=R.capabilities.getMaxAnisotropy();
 const o=new THREE.Mesh(new THREE.PlaneGeometry(4,.6875),basic('#ffffff',{map:t,transparent:true,alphaTest:.05,fog:false,toneMapped:false}));o.userData.sign=true;picksSign.push(o);
 let was;
 const draw=()=>{const q=k.getContext('2d'),v=was=been(ring);q.clearRect(0,0,1024,176);q.font=dark?'700 112px "Chakra Petch",Arial,sans-serif':'600 114px Gabarito,Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';
  const w=q.measureText(s.name).width+84,x=512-w/2;
  /* by day a visited sign turns sea green, at night it goes dim */
  t.encoding=dark?THREE.LinearEncoding:THREE.sRGBEncoding;q.fillStyle=dark?'#080a1a':v?'#4f8f92':'#2f5566';
  if(dark){q.fillRect(x,6,w,164);q.strokeStyle=edge[s.id];q.lineWidth=8;q.strokeRect(x+4,10,w-8,156);}
  else{const r=22,y=6,h=164;q.beginPath();q.moveTo(x+r,y);q.arcTo(x+w,y,x+w,y+h,r);q.arcTo(x+w,y+h,x,y+h,r);q.arcTo(x,y+h,x,y,r);q.arcTo(x,y,x+w,y,r);q.fill();}
  q.fillStyle=dark?'#f2f6ff':'#fbf8f1';
  q.fillText(s.name,512,94);t.needsUpdate=true;};
 if(s.id==='projects'){o.position.set(0,2.98,-.8);room.table.add(o);[-.8,.8].forEach(x=>poles.push(box(.05,2,.05,new THREE.MeshStandardMaterial({color:'#8c5a3c'}),x,.72,-.84,room.table)));}
 else if(s.lbl[0]<-6.5){o.position.set(-6.88,3.84,s.lbl[2]);o.rotation.y=Math.PI/2;scene.add(o);}
 else{o.position.set(s.lbl[0],3.84,-6.88);scene.add(o);}
 o.userData.st=s.id;room.picks.push(o);
 const y=o.position.y;
 /* once visited, a sign goes dim at night and sea green by day */
 signs.push({draw,tick:()=>{const z=signSize();o.scale.setScalar(dark?z:z*.9);o.position.y=y+(z-1.22)*.5+(dark?0:.08);const v=been(ring);if(v!==was)draw();o.material.color.setScalar(dark&&v?.5:1);}});
});
const drawSigns=()=>signs.forEach(s=>s.draw());
/* the screen above the workbench shows a few lines of code */
const code=canvas(520,270,(q,w,h)=>{q.fillStyle='#071a1a';q.fillRect(0,0,w,h);const L=[[0,'for robot in class:',GR],[1,'robot.learn("Python")','#d9fff0'],[1,'robot.build()','#d9fff0'],[1,'if robot.works():','#d9fff0'],[2,'celebrate()',YE]];q.font='600 34px Consolas,monospace';L.forEach(([a,s,c],i)=>{q.fillStyle=c;q.fillText(s,28+a*44,56+i*46);});});
add(new THREE.PlaneGeometry(2.5,1.25),basic('#ffffff',{map:tex(code)}),-3.6,2.625,-6.92);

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
 /* robot: visor strip and glowing belt */
 tube(.36,.05,.02,CY,0,1.03,.365,bod);const belt=add(new THREE.TorusGeometry(.345,.025,6,28),basic(PK),0,.32,0,bod);belt.rotation.x=Math.PI/2;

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
const join=root=>{root.updateWorldMatrix(true,true);const back=root.matrixWorld.clone().invert();const by=new Map();root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.userData.live&&!Array.isArray(o.material)){const k=(o.material.type+o.material.color.getHex()+o.castShadow+o.receiveShadow+(o.material.map?o.id:''));(by.get(k)||by.set(k,[]).get(k)).push(o);}});
 by.forEach(list=>{if(list.length<2)return;const P=[],N=[];list.forEach(o=>{const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld).applyMatrix4(back);P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);o.parent.remove(o);});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));const m=new THREE.Mesh(g,list[0].material);m.castShadow=list[0].castShadow;m.receiveShadow=list[0].receiveShadow;root.add(m);});};
/* the bright room is a beach house in Penang. One sun lights the room and the beach, and both use the same colours: sand, light wood, warm white and sea blue */
const seaside=new THREE.Group(),cosy=new THREE.Group(),dayTicks=[];scene.add(seaside,cosy);
const HAZE='#c6dde8',haze=new THREE.Fog(HAZE,40,110),skyBg=new THREE.Color('#9ccdec'),hazeBg=new THREE.Color(HAZE);
let grass=null;const small=matchMedia('(pointer:coarse)').matches;
/* colours are written as they look on screen, the light is worked out in linear values */
const T=c=>new THREE.Color(c).convertSRGBToLinear();
const daytime=()=>{
 /* smooth random values, the base of every natural surface here */
 const G=[];for(let i=0;i<4096;i++)G.push(rnd());
 const nz=(x,y,p)=>{const a=Math.floor(x),b=Math.floor(y),f=x-a,g=y-b,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(i,j)=>{if(p){i=((i%p)+p)%p;j=((j%p)+p)%p;}return G[((i*57+j*131)%4096+4096)%4096];};
  return (h(a,b)*(1-u)+h(a+1,b)*u)*(1-v)+(h(a,b+1)*(1-u)+h(a+1,b+1)*u)*v;};
 const fbm=(x,y,o,p)=>{let s=0,k=.5,n=0;for(let i=0;i<o;i++){s+=nz(x,y,p)*k;n+=k;k*=.5;x*=2;y*=2;if(p)p*=2;}return s/n;};
 const mixc=(a,b,k)=>a.clone().lerp(b,Math.max(0,Math.min(1,k))),ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
 const paint=(n,f)=>canvas(n,n,q=>{const d=q.createImageData(n,n);for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i+=4){const c=f(x/n,y/n);d.data[i]=c[0];d.data[i+1]=c[1];d.data[i+2]=c[2];d.data[i+3]=255;}q.putImageData(d,0,0);});
 const pic=(c,rx,ry)=>{const t=tex(c,false,rx,ry);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t;};
 const grain=tex(paint(256,(x,y)=>{const v=205+(fbm(x*24,y*24,3,24)-.5)*90+(rnd()-.5)*26;return [v,v,v];}));grain.anisotropy=8;

 const mats={},dm=(c,o)=>mats[c]||(mats[c]=new THREE.MeshLambertMaterial(Object.assign({color:T(c)},o||{}))),two={side:THREE.DoubleSide};
 const live=(g,loose)=>{if(g.isGroup&&!loose)join(g);g.traverse(o=>{o.userData.live=true;});return g;};
 const casts=g=>{g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true;});return g;};
 /* W is turned towards the visitor: x runs left to right on the screen, z comes closer */
 const W=new THREE.Group();W.rotation.y=Math.PI/4;seaside.add(W);
 const group=(x,y,z,par)=>{const g=new THREE.Group();g.position.set(x,y,z);(par||W).add(g);return g;};
 const SEA=-1.9;
 const wob=a=>1+.05*Math.sin(3*a+1)+.035*Math.sin(5*a+2)+.015*Math.sin(9*a);
 const soup=(P)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return g;};

 /* the ground of our island: lawn, a soft dune, then sand running down into the water */
 const ringR=(x,z)=>Math.hypot(x,z)/wob(Math.atan2(z,x));
 const ground=(x,z)=>{const r=ringR(x,z)+(fbm(x*.35+40,z*.35+9,2)-.5)*.7,out=ss(10.6,11.6,Math.abs(x)+Math.abs(z));
  return -.26-ss(11.7,13.2,r)*.42-ss(12.9,15.6,r)*1.22-ss(15.4,21,r)*2.4+out*(fbm(x*.5,z*.5,3)-.5)*.3*(1-ss(14,16,r));};
 const lawn=(x,z)=>1-ss(12.1,12.9,ringR(x,z)+(fbm(x*.9+7,z*.9,3)-.5)*1.7);
 const field=(x0,z0,w,d,nx,nzz,h,col,par,map)=>{const g=new THREE.PlaneGeometry(w,d,nx,nzz);g.rotateX(-Math.PI/2);const v=g.attributes.position,u=g.attributes.uv,C=[];for(let i=0;i<v.count;i++){const x=v.getX(i)+x0,z=v.getZ(i)+z0,y=h(x,z);v.setXYZ(i,x,y,z);u.setXY(i,x*.3,z*.3);const c=col(x,z,y);C.push(c.r,c.g,c.b);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();const o=add(g,new THREE.MeshLambertMaterial({vertexColors:true,map:map===false?null:grain}),0,0,0,par||W);o.userData.live=true;return o;};
 const gA=T('#839a57'),gB=T('#6f8a4a'),gC=T('#a0ac6b'),sA=T('#ead9b6'),sB=T('#dcc79e'),wet=T('#b39c76'),deepS=T('#a9b08c');
 const soil=field(0,0,44,44,116,116,ground,(x,z,y)=>{const n=fbm(x*.6,z*.6,3),g=mixc(mixc(gB,gA,n*1.6),gC,(fbm(x*1.7+5,z*1.7,2)-.45)*1.6),s=mixc(mixc(sB,sA,fbm(x*.8,z*.8+20,3)*1.5),wet,1-ss(SEA+.03,SEA+.42,y));return mixc(y<SEA?mixc(s,deepS,ss(SEA,SEA-1.4,y)):s,g,lawn(x,z));});soil.receiveShadow=true;
 /* nothing is drawn under the floor of the room */
 {const g=soil.geometry,v=g.attributes.position,I=g.index.array,K=[];for(let i=0;i<I.length;i+=3)if([0,1,2].some(k=>Math.abs(v.getX(I[i+k]))+Math.abs(v.getZ(I[i+k]))>10))K.push(I[i],I[i+1],I[i+2]);g.setIndex(K);}

 /* water: clear by the beach, deep blue further out, with moving ripples, soft foam and a little sun sparkle */
 {const n=256,H=new Float32Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++)H[y*n+x]=fbm(x/n*8,y/n*8,4,8);
  const at=(x,y)=>H[((y+n)%n)*n+(x+n)%n],nt=tex(paint(n,(x,y)=>{x=Math.round(x*n);y=Math.round(y*n);return [128+(at(x+1,y)-at(x-1,y))*1500,128+(at(x,y+1)-at(x,y-1))*1500,at(x,y)*255];}));nt.anisotropy=4;
  const u={n:{value:nt},t:{value:0},f:{value:new THREE.Vector2(40,110)},hz:{value:new THREE.Color(HAZE)}};
  const m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,
   vertexShader:'varying vec3 p,w;void main(){p=position;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
   fragmentShader:`varying vec3 p,w;uniform sampler2D n;uniform float t;uniform vec2 f;uniform vec3 hz;
   float wob(float a){return 1.+.05*sin(3.*a+1.)+.035*sin(5.*a+2.)+.015*sin(9.*a);}
   void main(){vec2 q=p.xz;float far=distance(w,cameraPosition);
    vec3 a=texture2D(n,q*.017+t*vec2(.0035,.0022)).xyz,b=texture2D(n,q*.052-t*vec2(.006,-.0045)).xyz,c=texture2D(n,q*.15+t*vec2(-.011,.013)).xyz,e=texture2D(n,q.yx*.11+t*vec2(.009,.01)).xyz;
    float cd=1.-smoothstep(25.,80.,far)*.75;vec2 g=((a.xy-.5)*.16+(b.xy-.5)*.2+((c.xy-.5)*.24+(e.yx-.5)*.24))*cd;
    vec3 N=normalize(vec3(-g.x,1.05,-g.y)),V=normalize(cameraPosition-w),L=normalize(vec3(.62,.72,.3)),S=normalize(vec3(-.45,.62,-.62));
    float d1=length(q)-15.6*wob(atan(q.y,q.x)),d2=(length((q-vec2(24.,-22.))/vec2(12.,9.))-.9)*9.5,d=min(d1,d2)+(a.z-.5)*1.1;
    vec3 col=mix(vec3(.66,.83,.76),vec3(.33,.68,.70),1.-exp(-max(d,0.)*.3));
    col=mix(col,vec3(.16,.46,.57),1.-exp(-max(d,0.)*.05));
    col*=.97+.2*(a.z-.5)+.08*(b.z-.5);
    col*=1.+1.15*(dot(N,L)-L.y/1.0*.98);
    float fr=.02+.98*pow(1.-max(dot(N,V),0.),5.);col=mix(col,vec3(.74,.86,.93),clamp(fr*1.5,0.,.8));
    float sp=pow(max(dot(reflect(-S,N),V),0.),90.);col+=vec3(1.,.95,.84)*sp*.28*cd;
    float run=d-.25-.3*sin(t*.55+a.z*9.),lace=smoothstep(.42,.66,c.z*.55+e.z*.6);
    float foam=smoothstep(.34,0.,abs(run))*(.35+.65*lace);
    foam+=smoothstep(.82,1.,sin(d*1.9+t*.55+a.z*8.))*smoothstep(3.6,.6,d)*step(0.,d)*lace*.55;
    col=mix(col,vec3(.97,.985,.98),clamp(foam,0.,.92));
    float al=max(mix(.25,1.,smoothstep(-.2,4.6,d)),foam*.95);
    gl_FragColor=vec4(mix(col,hz,smoothstep(f.x,f.y,far)*.96),al);}`});
  const sea=new THREE.PlaneGeometry(420,420);sea.rotateX(-Math.PI/2);live(add(sea,m,0,SEA,0,W));
  dayTicks.push(t=>{u.t.value=t;u.f.value.set(haze.near,haze.far);});}

 /* leaves of trees and bushes: thousands of small leaves over a dark core */
 const blobs=[],leafCols=['#6f8f45','#5b7d3b','#7f9d50','#4c6d35','#8ba658'].map(T);
 const crown=(x,y,z,r,n,s)=>{blobs.push([x,y,z,r,Math.round(n*(small?.6:1)),s||.2]);add(new THREE.IcosahedronGeometry(r*.84,2),dm('#3d5a2c'),x,y,z,W).castShadow=true;};
 const growLeaves=()=>{const g=soup([0,0,0,-.42,.5,.1,0,1,0, 0,0,0,0,1,0,.42,.5,.1]),N=blobs.reduce((a,b)=>a+b[4],0),o=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial(two),N),M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),z=new THREE.Vector3(0,0,1),D=new THREE.Vector3(),P=new THREE.Vector3(),sc=new THREE.Vector3(),tw=new THREE.Quaternion(),c=new THREE.Color();let i=0;
  blobs.forEach(([x,y,zz,r,n,s])=>{for(let k=0;k<n;k++){D.set(rnd()*2-1,rnd()*1.7-.7,rnd()*2-1).normalize();const e=r*(.8+rnd()*.32);P.set(x+D.x*e,y+D.y*e,zz+D.z*e);const lit=.62+.5*Math.max(0,D.y)+(rnd()-.5)*.2;D.x+=(rnd()-.5)*.9;D.y+=(rnd()-.2)*.9;D.z+=(rnd()-.5)*.9;Q.setFromUnitVectors(z,D.normalize());tw.setFromAxisAngle(z,rnd()*6.28);Q.multiply(tw);sc.setScalar(s*(.7+rnd()*.7));o.setMatrixAt(i,M4.compose(P,Q,sc));o.setColorAt(i++,c.copy(pick(leafCols)).multiplyScalar(lit*1.15));}});
  o.receiveShadow=false;W.add(o);};
 const tree=(x,z,s)=>{const y=ground(x,z);const k=add(new THREE.CylinderGeometry(.09*s,.17*s,1.9*s,8),dm('#75624d'),x,y+.9*s,z,W);k.castShadow=true;[[0,2.3,0,.85],[.65,1.95,.25,.6],[-.62,2,-.1,.64],[.1,2.95,-.1,.58],[-.15,2.05,.62,.5]].forEach(([a,b,c,r])=>crown(x+a*s,y+b*s,z+c*s,r*s,190,.26*s));};
 const bush=(x,z,s,bloom)=>{const y=ground(x,z);[[0,.24,0,.4],[.42,.17,.1,.29],[-.38,.18,.12,.31]].forEach(([a,b,c,r])=>crown(x+a*s,y+b*s,z+c*s,r*s,100,.165));
  if(bloom)for(let i=0;i<8;i++){const a=rnd()*6.28,r=rnd()*.34*s,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r+.04,py=y+.24*s+Math.sqrt(Math.max(.02,.2*s*s-r*r));for(let k=0;k<5;k++){const f=add(new THREE.CircleGeometry(.032,6),dm(bloom,two),px+Math.cos(k*1.257)*.034,py,pz+Math.sin(k*1.257)*.034,W);f.rotation.x=-1.2;}}};

 /* coconut palms: a ringed trunk and fronds made of single leaflets */
 const frond=(len,seed)=>{const P=[],at=u=>[0,(.36*u-.92*u*u)*len,len*(u-.16*u*u*u)],n=26;for(let i=0;i<n;i++){const u=.1+i/n*.9,a=at(u),b=at(Math.min(1,u+.03)),l=len*.34*Math.sin(Math.PI*(.16+u*.8))*(.86+nz(i*.7,seed)*.28),dr=.3+nz(i,seed+3)*.35;
   [-1,1].forEach(q=>{P.push(...a,q*l,a[1]-l*dr,a[2]+l*.62,...b);});P.push(-.018,a[1],a[2],.018,a[1],a[2],...b);}
  return soup(P);};
 const palm=(x,z,h,lean,turn)=>{const g=group(x,ground(x,z)-.08,z);g.rotation.y=turn;let px=0,py=0;const n=18;for(let i=0;i<n;i++){const u=i/n,s=h/n,a=lean*(.25+u*.55),r=.155-.065*u+(i?0:.05),o=add(new THREE.CylinderGeometry(r*1.05,r*.94,s*1.05,9),dm(['#8b7a66','#7c6c59','#95836e'][i%3]),px+Math.sin(a)*s/2,py+Math.cos(a)*s/2,0,g);o.rotation.z=-a;px+=Math.sin(a)*s;py+=Math.cos(a)*s;}
  for(let i=0;i<20;i++){const k=i/20,o=add(frond(1.75+rnd()*.55,i*3+x),dm(k>.88?'#a3935a':['#5f7f3a','#718f45','#4f7034'][i%3],two),px,py,0,g);o.rotation.set(-.55+k*1.45,i*2.4,0,'YXZ');}
  for(let i=0;i<5;i++)add(new THREE.SphereGeometry(.095,9,7),dm('#6d6a35'),px+Math.sin(i*1.26)*.15,py-.16,Math.cos(i*1.26)*.15,g);casts(g);};
 palm(-12.7,-2.6,4.5,-.42,.2);palm(-13.2,1.7,3.7,-.6,-.3);palm(12.7,-3,4.6,.42,.1);palm(13.3,-6.4,3.7,.55,.4);palm(-11.2,7.2,3.3,-.5,-.6);palm(-13.9,-6.6,4.2,-.35,.5);
 [[-6.5,-6.2,1.05],[-9.1,-3.9,.9],[-3.2,-9.4,1.15],[3.4,-9.4,1.1],[6.8,-6,1],[9.4,-3.7,.85],[-8.4,-7,1.2],[8.6,-7.3,1.2],[0,-11.3,1.1]].forEach(a=>tree(...a));
 [[2.4,11,.8],[3.4,10,1.05],[4.2,9.5,.7],[6.3,7.3,.95],[7,6.6,1.1],[7.7,5.5,.8],[9.6,3.4,1],[10.3,2.7,.75]].forEach(([x,z,k],i)=>{bush(-x,z,k,i%3?null:'#f4ede4');bush(x+.1,z-.1,k*.95,i%3===1?'#e7b9b4':null);});
 growLeaves();
 /* real blades of grass, thinner towards the sand */
 {const N=small?4500:10000,P=[];for(let i=0;i<4;i++){const a=i*1.57,x=Math.cos(a)*.05,z=Math.sin(a)*.05,l=.085+(i%3)*.022;P.push(x-.016*Math.sin(a),0,z+.016*Math.cos(a),x+.016*Math.sin(a),0,z-.016*Math.cos(a),x*2.6,l,z*2.6);}
  const g=soup(P),v=g.attributes.normal;for(let i=0;i<v.count;i++)v.setXYZ(i,0,1,0);
  const o=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial(two),N),M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),p=new THREE.Vector3(),s=new THREE.Vector3(),c=new THREE.Color();let i=0,tries=0;
  while(i<N&&tries++<N*8){const x=(rnd()-.5)*28,z=(rnd()-.5)*28;if(Math.abs(x)+Math.abs(z)<(z>0?11.9:10.4))continue;const l=lawn(x,z);if(rnd()>l)continue;const k=(.7+rnd()*.8)*(l<.8?1.25:1);o.setMatrixAt(i,M4.compose(p.set(x,ground(x,z)-.01,z),Q.setFromAxisAngle(Y,rnd()*6.28),s.set(k,k,k)));o.setColorAt(i++,c.copy(gA).lerp(gC,rnd()).multiplyScalar(1.12+rnd()*.32));}
  o.count=i;W.add(o);grass=o;}

 /* beach things in plain wood and canvas */
 {const x=13.1,z=2.4,g=group(x,ground(x,z)-.03,z);g.rotation.y=-.5;g.scale.setScalar(.92);add(new THREE.CylinderGeometry(.035,.04,2.5,8),dm('#a08560'),0,1.2,0,g);const top=add(new THREE.ConeGeometry(1.45,.5,8,1,true),dm('#f1e9d8',two),0,2.42,0,g);top.rotation.y=.3;const rim=add(new THREE.CylinderGeometry(1.45,1.47,.13,8,1,true),dm('#e6dcc6',two),0,2.12,0,g);rim.rotation.y=.3;
  [-.62,.62].forEach(a=>{const c=group(a,0,.55,g);box(.6,.05,1.35,dm('#a88a63'),0,.26,.1,c);const b=box(.6,.05,.75,dm('#a88a63'),0,0,0,c);b.position.set(0,.5,-.78);b.rotation.x=.85;box(.52,.07,1.25,dm('#f4eee1'),0,.31,.12,c);const e=box(.52,.07,.68,dm('#f4eee1'),0,0,0,c);e.position.set(0,.56,-.74);e.rotation.x=.85;[[-.25,-.5],[.25,-.5],[-.25,.65],[.25,.65]].forEach(([p,d])=>box(.05,.27,.05,dm('#8d7350'),p,0,d,c));});casts(g);}
 {const g=group(-13.4,SEA,7);g.rotation.y=-.35;for(let i=0;i<32;i++)box(.21,.05,1.25,dm(['#a59478','#978569','#b0a084'][(i*7)%3]),-i*.225,1.02+nz(i,2)*.02,(nz(i,5)-.5)*.06,g);[-.45,.45].forEach(z=>box(7.2,.12,.1,dm('#86755b'),-3.5,.9,z,g));[0,-1.75,-3.5,-5.25,-6.9].forEach(x=>[-.6,.6].forEach(z=>add(new THREE.CylinderGeometry(.065,.075,2.5,8),dm('#7a6a52'),x,.25,z,g)));casts(g);}
 const hull=(l,w,h,c,par,y)=>{const P=[],n=12,R=k=>{const u=k/n,b=Math.pow(Math.sin(Math.PI*Math.min(1,.18+u*.82)),.62)*w;return [(u-.5)*l,b,h*(1+.35*u*u)];};for(let k=0;k<n;k++){const [x,b,t]=R(k),[X,B,U]=R(k+1);[-1,1].forEach(s=>{const a=[x,t,s*b],d=[X,U,s*B],e=[x,-.12,s*b*.45],f=[X,-.12,s*B*.45];s>0?P.push(...a,...e,...d,...d,...e,...f):P.push(...a,...d,...e,...d,...f,...e);});P.push(x,t*.8,-b,x,t*.8,b,X,U*.8,B,x,t*.8,-b,X,U*.8,B,X,U*.8,-B);}
  const [x,b,t]=R(0);P.push(x,t,-b,x,-.12,-b*.45,x,t,b,x,t,b,x,-.12,-b*.45,x,-.12,b*.45);return add(soup(P),dm(c,two),0,y||0,0,par);};
 const sail=(...p)=>{const [A,B,C]=p.map(v=>new THREE.Vector3(...v)),P=[],n=6,q=(i,j)=>{const a=i/n,b=j/n,v=A.clone().multiplyScalar(1-a-b).addScaledVector(B,a).addScaledVector(C,b);v.z+=.9*a*b+.55*a*(1-a-b)+.3*b*(1-a-b);return v.toArray();};for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){P.push(...q(i,j),...q(i+1,j),...q(i,j+1));if(j<n-i-1)P.push(...q(i+1,j),...q(i+1,j+1),...q(i,j+1));}return soup(P);};
 const yacht=(x,z,s,k)=>{const g=group(x,SEA,z);g.scale.setScalar(s);hull(2.5,.36,.3,'#f3f0e9',g);box(.8,.16,.36,dm('#e9e3d6'),-.1,.26,0,g);box(2.1,.035,.5,dm('#b39a74'),-.12,.25,0,g);add(new THREE.CylinderGeometry(.018,.022,3.4,6),dm('#d8d4ca'),.22,1.9,0,g);add(sail([.18,.62,0],[-1.12,.62,0],[.2,3.45,0]),dm('#fbf8f0',two),0,0,0,g);add(sail([.3,.5,0],[1.2,.45,0],[.26,2.9,0]),dm('#f3eee2',two),0,0,0,g);
  live(g);dayTicks.push(t=>{const a=t*.05+k;g.position.set(x+Math.sin(a)*4,SEA+Math.sin(t*.9+k)*.03,z+Math.cos(a)*1.4);g.rotation.set(.09+Math.sin(t*.7+k)*.025,Math.atan2(Math.sin(a)*1.4,Math.cos(a)*4),0);});};
 yacht(-21.5,-6.5,.95,1);yacht(22,-3.5,.9,3.6);yacht(-7,-33,1,2);yacht(24,13,.95,5);yacht(-33,-30,.9,4);
 {const g=group(-18.2,SEA,10.1);g.rotation.y=.5;hull(2.4,.34,.26,'#8f7350',g);hull(2.2,.28,.24,'#a98c64',g,.03);[-.45,.3].forEach(x=>box(.14,.04,.58,dm('#b79c74'),x,.22,0,g));live(g);dayTicks.push(t=>{g.position.y=SEA+Math.sin(t*1.1)*.025;g.rotation.x=Math.sin(t*.9)*.03;});}

 /* the Penang Bridge in pale concrete */
 {const z=-20,y=.7,pale=dm('#d9d4c8'),B=(...a)=>box(...a,W);B(116,.2,1.8,pale,-43,y,z);B(116,.02,1.5,dm('#8b8d8e'),-43,y+.2,z);[-.86,.86].forEach(d=>B(116,.13,.06,pale,-43,y+.2,z+d));B(116,.012,.04,dm('#e9e7df'),-43,y+.215,z);
  /* the road runs down onto the island */
  {const g=group(15,y,z);g.rotation.z=-.27;box(7,.2,1.8,pale,3.45,0,0,g);box(7,.02,1.5,dm('#8b8d8e'),3.45,.2,0,g);[-.86,.86].forEach(d=>box(7,.13,.06,pale,3.45,.2,d,g));}
  for(let x=14;x>-98;x-=3.6)if(x<-29||x>-8.6){[-.55,.55].forEach(d=>add(new THREE.CylinderGeometry(.15,.17,2.9,9),pale,x,y-1.4,z+d,W));B(.4,.18,1.6,pale,x,y-.17,z);}
  const rod=(a,b)=>{const A=new THREE.Vector3(...a),C=new THREE.Vector3(...b),o=add(new THREE.CylinderGeometry(.016,.016,A.distanceTo(C),4),dm('#e4e1d8'),0,0,0,W);o.position.copy(A).add(C).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),C.sub(A).normalize());};
  [-24.5,-13].forEach(x=>{[-1.02,1.02].forEach(d=>{B(.4,10.6,.34,pale,x,SEA-.3,z+d);for(let i=1;i<11;i++)[-1,1].forEach(q=>rod([x,8.1-(10-i)*.24,z+d],[x+q*i*.54,y+.24,z+d*.84]));});B(.32,.34,2,pale,x,7,z);B(.32,.34,2,pale,x,3.4,z);B(1.3,.6,3.1,dm('#c5bfb1'),x,SEA-.25,z);});
  ['#b9503d','#eeeae2','#3d4b57','#dcdcd8','#5b7f93','#c9c4b8','#eeeae2'].forEach((c,i)=>{const g=group(0,y+.21,z+(i%2?.38:-.38)),d=i%2?1:-1;box(.44,.1,.2,dm(c),0,.04,0,g);box(.24,.09,.18,dm('#39434b'),-.02,.14,0,g);live(g);const p=t=>{g.position.x=d*(((i*11.3+t*1.9)%62)-31)-16;};p(0);dayTicks.push(p);});}

 /* Penang island with its forest hills, and quieter hills in the distance */
 const fA=T('#4f6b3a'),fB=T('#6a8449'),fC=T('#3d5630');
 const isle=(x,z)=>{const a=x-24,b=z+22,e=1-(a*a/144+b*b/81)+(fbm(x*.3,z*.3,2)-.5)*.1;return {e,y:SEA-1.2+Math.max(-1,Math.min(2,e*6))+7.4*Math.exp(-((a-1.5)*(a-1.5)/26+(b+3.4)*(b+3.4)/9))*(.72+.6*fbm(x*.35,z*.35,3))*ss(.1,.4,e)+3.6*Math.exp(-((a+5)*(a+5)/9+(b+2.6)*(b+2.6)/6))*ss(.1,.4,e)};};
 field(24,-22,28,22,small?70:104,small?56:84,(x,z)=>{const {y}=isle(x,z);return y+ss(SEA+1.05,SEA+1.7,y)*(fbm(x*2.4,z*2.4,2)-.4)*.75;},(x,z,y)=>{const n=fbm(x*2.4,z*2.4,2),s=mixc(wet,sA,ss(SEA,SEA+.4,y));return mixc(s,mixc(mixc(fC,fA,n*1.7),fB,(n-.5)*2.6),ss(SEA+.62,SEA+.95,y+(fbm(x,z,2)-.5)*.3));});
 {const g=group(24,SEA+.72,-22);['#e8dcc3','#d8c3a0','#c6d2cf','#e9e1d2','#d9b59a','#cfd3bd','#eadfc6'].forEach((c,i)=>{const h=.85+nz(i,8)*.45,q=group(-5.6+i*1.08,0,5.1-Math.abs(i-3)*.16,g);box(1,h,1,dm(c),0,0,0,q);const P=[-.56,0,.6,.56,0,.6,.56,.38,0, -.56,0,.6,.56,.38,0,-.56,.38,0, .56,0,-.6,-.56,0,-.6,-.56,.38,0, .56,0,-.6,-.56,.38,0,.56,.38,0, .56,0,.6,.56,0,-.6,.56,.38,0, -.56,0,-.6,-.56,0,.6,-.56,.38,0];add(soup(P),dm(i%2?'#a8684a':'#985d43'),0,h,0,q);[-.27,0,.27].forEach(a=>box(.14,.26,.02,dm('#5c6f74'),a,h-.42,.505,q));box(1,.03,.26,dm('#b98a68'),0,.42,.6,q);[-.24,.24].forEach(a=>box(.26,.32,.02,dm('#6a5442'),a,0,.505,q));});}
 [[-42,-50,40,18,8.5],[-14,-60,44,18,6.5],[14,-62,46,20,8],[44,-52,40,20,10],[66,-22,26,24,6.5],[-70,-20,26,26,6.5]].forEach(([x,z,w,d,h],i)=>field(x,z,w,d,small?36:60,small?18:28,(a,b)=>{const u=(a-x)/w*2,v=(b-z)/d*2,e=Math.max(0,1-u*u-v*v);return SEA-.6+h*Math.pow(e,.8)*(.45+.85*fbm(a*.13+i*9,b*.13,4));},(a,b)=>mixc(fC,fB,fbm(a*.5,b*.5,3)*1.3),W,false));

 /* soft clouds far out over the sea, and a few gulls */
 {const puff=pic(canvas(128,128,q=>{for(let i=0;i<34;i++){const a=rnd()*6.28,r=rnd()*30,x=64+Math.cos(a)*r,y=66+Math.sin(a)*r*.7,s=12+rnd()*20,g=q.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,'rgba(255,255,255,.2)');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(0,0,128,128);}}));
  const m=new THREE.SpriteMaterial({map:puff,transparent:true,opacity:.85,depthWrite:false,toneMapped:false,fog:false});
  [[-34,6,-34,1.2],[-6,8,-42,1.5],[24,7,-40,1.3],[46,8,-36,1.4],[-54,7,-30,1.2]].forEach(([x,y,z,s],i)=>{const g=group(x,y,z);for(let k=0;k<11;k++){const o=new THREE.Sprite(m),e=2.4+rnd()*2.4;o.scale.set(e*1.35*s,e*s*.8,1);o.position.set((rnd()-.5)*7*s,(rnd()-.4)*1.1*s,(rnd()-.5)*2);o.renderOrder=3;g.add(o);}live(g,true);dayTicks.push(t=>{g.position.x=((x+60+t*(.22+i*.02))%120)-60;});});}
 for(let i=0;i<5;i++){const g=group(0,0,0),m=dm('#f4f2ec',two),L=add(soup([0,0,.07,0,0,-.07,-.3,.05,-.02,-.3,.05,-.02,0,0,-.07,-.52,0,-.1]),m,0,0,0,g),Q=add(soup([0,0,.07,.3,.05,-.02,0,0,-.07,.3,.05,-.02,.52,0,-.1,0,0,-.07]),m,0,0,0,g);live(g,true);
  const r=13+i*2,v=.08+.012*i,p=t=>{const a=t*v+i*1.9;g.position.set(Math.cos(a)*r*1.15-1,3+i*.6+Math.sin(t*.5+i)*.3,Math.sin(a)*r*.3-22);g.rotation.y=-a;const f=Math.sin(t*3.4+i*2)*.32+.12;L.rotation.z=-f;Q.rotation.z=f;};p(0);dayTicks.push(p);}

 /* the room itself, in the colours of the beach */
 const wood=pic(canvas(2048,2048,(q,w)=>{const n=20,b=w/n;for(let i=0;i<n;i++){let y=-rnd()*500;while(y<w){const l=420+rnd()*620,v=nz(i*3.1,y*.01),c=mixc(new THREE.Color('#c9ab82'),new THREE.Color(v>.5?'#d6bb94':'#b99870'),Math.abs(v-.5)*1.5);q.save();q.beginPath();q.rect(i*b,y,b,l);q.clip();q.fillStyle='#'+c.getHexString();q.fillRect(i*b,y,b,l);
    for(let k=0;k<44;k++){const x=i*b+rnd()*b,a=rnd();q.strokeStyle=a>.35?'rgba(112,80,48,'+(.05+rnd()*.12)+')':'rgba(255,238,208,'+(.05+rnd()*.12)+')';q.lineWidth=.6+rnd()*2.4;q.beginPath();q.moveTo(x,y);q.bezierCurveTo(x+(rnd()-.5)*16,y+l*.3,x+(rnd()-.5)*16,y+l*.7,x+(rnd()-.5)*10,y+l);q.stroke();}
    if(rnd()<.35){const x=i*b+b*(.3+rnd()*.4),yy=y+l*rnd();for(let k=5;k>0;k--){q.strokeStyle='rgba(100,68,40,.16)';q.lineWidth=2;q.beginPath();q.ellipse(x,yy,k*2.6,k*6,0,0,7);q.stroke();}}
    q.fillStyle='rgba(66,44,26,.5)';q.fillRect(i*b,y,1.8,l);q.fillRect(i*b,y,b,1.8);q.restore();y+=l;}}
   /* soft darkness where things touch the floor */
   const dim=(x,z,X,Z,s,a)=>{q.save();q.filter='blur('+s+'px)';q.fillStyle='rgba(52,38,28,'+a+')';const f=v=>(v+7)/14*w;q.fillRect(f(x),f(z),f(X)-f(x),f(Z)-f(z));q.restore();};
   dim(-7.4,-7.4,-6.7,7,46,.6);dim(-7.4,-7.4,7,-6.7,46,.6);dim(-7,-4.1,-6.2,.5,26,.45);dim(-7,2.4,-6.15,5.8,24,.45);dim(-.6,-7,2.6,-5.7,30,.5);dim(.3,-5.2,1.7,-4.6,18,.4);dim(-5.3,-6.9,-1.9,-5.8,40,.28);dim(4.7,-.3,5.9,.8,26,.4);}));
 const std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:T(c),roughness:.8},o||{}));
 const tone={'#8c5a3c':'#9c7c5c','#6b4430':'#80644a','#c79a63':'#c4a57c','#f2e6d0':'#f4efe5','#fbf7ef':'#f6f2ea','#6d7f8c':'#bfa27d','#4a5864':'#6b6a66','#1b1b1f':'#232426','#26262b':'#2b2c2f','#3a2a20':'#57473a','#7a5c3e':'#a8946f','#e4572e':'#c4694c','#3ec6b8':'#5d9ea0','#f2c14e':'#d9b36a','#ff8a3d':'#dd8453','#f5c542':'#a9824f','#e9eef0':'#eceae4','#fff3e3':'#f5efe4','#cfd8dc':'#cfd2d0','#7dbb74':'#7d9457','#4b9457':'#5f7d3f','#5da862':'#708c49','#5fae5a':'#6b8a45','#4e9a4a':'#59783b','#f0562a':'#c25c42','#ffd35c':'#dcb765','#2f7fd1':'#4b81a3','#d98a2b':'#c08a4c','#2a86b8':'#4a93ad','#cd7f32':'#b98455','#b9c3ca':'#c3c6c6'};
 const swap=new Map(),skip=o=>o.userData.sign||glowing.includes(o.material);
 const walk=o=>{if(own.has(o))return;if(o.isMesh&&!skip(o)&&!Array.isArray(o.material)){const m=o.material;if(!swap.has(m)){const c=m.clone(),h='#'+m.color.getHexString();c.color.copy(T(tone[h]||h));if(m.map){c.map=m.map.clone();c.map.encoding=THREE.sRGBEncoding;c.map.needsUpdate=true;}if(m.isMeshBasicMaterial)c.toneMapped=false;swap.set(m,c);}o.material=swap.get(m);}o.children.forEach(walk);};walk(scene);
 {const edge=std('#c2a47b');floor.material=[edge,edge,std('#ffffff',{map:wood,roughness:.62}),edge,edge,edge];}
 floorLines.forEach(m=>m.o.visible=false);
 {const c=paint(256,(x,y)=>{const v=(fbm(x*6,y*6,4,6)-.5)*16+(rnd()-.5)*5;return [236+v,229+v,216+v];}),a=pic(c,4,1.4);wallB.material=std('#ffffff',{map:a,roughness:.95});wallL.material=std('#f8f5f0',{map:a,roughness:.95});}
 [['#6f98a3'],['#eee5d3'],['#6f98a3']].forEach(([c],i)=>{rug[i].material=std(c,{roughness:1,map:grain});});
 bean.material=std('#e5dac4',{roughness:1});
 find('#e4572e',g=>g.height===2.7).forEach(m=>{m.o.material=std('#5b8794');});
 clouds.forEach(m=>m.o.visible=false);sunny.visible=false;
 pane.material=new THREE.MeshBasicMaterial({toneMapped:false,map:pic(canvas(512,256,(q,w,h)=>{let g=q.createLinearGradient(0,0,0,h*.58);g.addColorStop(0,'#8fbcd8');g.addColorStop(1,'#dbe9ec');q.fillStyle=g;q.fillRect(0,0,w,h);for(let i=0;i<60;i++){const x=rnd()*w,y=20+rnd()*70,s=14+rnd()*34;g=q.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,'rgba(255,255,255,.13)');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(0,0,w,h);}q.fillStyle='#9db4b4';q.beginPath();q.moveTo(0,h*.58);for(let x=0;x<=w;x+=8)q.lineTo(x,h*.58-fbm(x*.014,3,3)*46+10);q.lineTo(w,h*.58);q.fill();g=q.createLinearGradient(0,h*.56,0,h);g.addColorStop(0,'#7fb0ba');g.addColorStop(1,'#3f8697');q.fillStyle=g;q.fillRect(0,h*.56,w,h);for(let i=0;i<150;i++){const y=h*.57+Math.pow(rnd(),1.6)*h*.43;q.fillStyle='rgba(235,246,245,'+(.08+rnd()*.2)+')';q.fillRect(rnd()*w,y,6+rnd()*34,1);}}))});
 /* light from the sky and the sun, the same for the room and the beach */
 hemi.color.copy(T('#cfe3f2'));hemi.groundColor.copy(T('#c9b08a'));hemi.intensity=.78;sun.color.copy(T('#ffe9c9'));sun.intensity=1.12;lamp.intensity=.12;glow.intensity=.05;
 /* white wall tops, a wooden deck on the open sides and two plants */
 [[14.5,.09,.42,0,4.3,-7.13],[.42,.09,14.5,-7.13,4.3,0]].forEach(([w,h,d,x,y,z])=>{const o=box(w,h,d,std('#f4efe5'),x,y,z,cosy);o.castShadow=true;});
 {const deck=group(0,0,0,seaside),tones=['#b89c76','#ab8f69','#c2a781','#b1966f'].map(c=>std(c,{roughness:.9}));for(let i=0;i<5;i++){const a=7.14+i*.27,l=a+7.225,k=a+6.965;box(.25,.12,l,tones[(i*3)%4],a,-.2,a+.125-l/2,deck);box(k,.12,.25,tones[(i*3)%4],a-.135-k/2,-.2,a,deck);}deck.traverse(o=>{if(o.isMesh)o.receiveShadow=true;});}
 const pot=(x,z,s,c)=>{const g=group(x,0,z,cosy);g.scale.setScalar(s);add(new THREE.CylinderGeometry(.33,.25,.55,18),std(c),0,.275,0,g);add(new THREE.CylinderGeometry(.3,.3,.02,18),std('#5b4a3a'),0,.55,0,g);for(let i=0;i<13;i++){const o=add(frond(1.05+rnd()*.3,i*2),dm(['#5f7f3a','#718f45','#4f7034'][i%3],two),0,.55,0,g);o.rotation.set(-1.15+(i%4)*.22,i*2.4,0,'YXZ');}casts(g);};
 pot(-6.35,-6.3,1,'#d9cdb8');pot(6.5,-6.45,.8,'#6f98a3');
 /* the name stands on the wall, as it does at night */
 {const k=canvas(1024,150,()=>{}),nt=tex(k);nt.encoding=THREE.sRGBEncoding;const write=()=>{const q=k.getContext('2d');q.clearRect(0,0,1024,150);q.font='700 124px Gabarito,Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';q.lineJoin='round';q.lineWidth=18;q.strokeStyle='#fbf8f1';q.strokeText('Chon Feng Qi',512,78);q.fillStyle='#2f5566';q.fillText('Chon Feng Qi',512,78);nt.needsUpdate=true;};
  write();if(document.fonts)document.fonts.load('700 124px Gabarito').then(write,()=>{});
  const g=group(0,0,0,seaside);add(new THREE.PlaneGeometry(7.2,1.05),basic('#ffffff',{map:nt,transparent:true,fog:false,toneMapped:false}),2.2,4.88,-7.05,g);live(g,true);const lift=()=>{g.position.y=(signSize()-1.22)*1.45;};lift();dayTicks.push(lift);}
 dayTicks.forEach(f=>f(0));
 join(seaside);join(cosy);
};

/* what each look changes: which pieces show, their materials, and the lights. The night is only built when somebody asks for it */
const lamps=[hemi,sun,lamp,glow],own=new Set([...rings,outside,seaside,cosy]);
const snap=()=>{const list=new Map(),walk=o=>{if(own.has(o))return;list.set(o,[o.visible,o.material]);o.children.forEach(walk);};walk(scene);
 return {list,bg:scene.background,fog:scene.fog,lamps:lamps.map(l=>[l.color.getHex(),l.groundColor&&l.groundColor.getHex(),l.intensity]),glow:glowing.map(m=>m.emissive.getHex())};};
const show=(s,other)=>{
 if(other)other.list.forEach((v,o)=>{if(!s.list.has(o))o.visible=false;});
 s.list.forEach(([v,m],o)=>{o.visible=v;if(m)o.material=m;});
 scene.background=s.bg;scene.fog=s.fog;
 lamps.forEach((l,i)=>{const [c,g,n]=s.lamps[i];l.color.setHex(c);if(l.groundColor)l.groundColor.setHex(g);l.intensity=n;});
 glowing.forEach((m,i)=>m.emissive.setHex(s.glow[i]));};
const base=snap();let day=null,night=null,nightDraw=null;
/* by day the sun also reaches the beach and stands a little lower */
const sunAt=on=>{const c=sun.shadow.camera,e=on?10:19,n=2048;sun.position.set(...(on?[6,12,5]:[15,19,8]));Object.assign(c,{left:-e,right:e,top:e,bottom:-e,far:on?40:60});c.updateProjectionMatrix();sun.shadow.bias=on?-.0005:-.0004;sun.shadow.normalBias=on?0:.03;if(sun.shadow.mapSize.x!==n){sun.shadow.mapSize.set(n,n);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}};
/* slower computers get a slightly softer picture and less grass, so the room keeps moving smoothly */
const sharp=R.getPixelRatio();let level=0,slow=0,last=0,frame=0;
const ease=()=>{const n=performance.now(),d=n-last;last=n;if(d>250||document.hidden)return;slow=slow*.97+d*.03;if(++frame<90||slow<(level>1?36:27)||level>2)return;frame=0;level++;if(level===1)R.setPixelRatio(Math.min(sharp,1));if(level===2&&grass)grass.count=grass.count>>1;if(level===3)R.setPixelRatio(Math.min(sharp,.85));};
window.setLook=on=>{
 const visited=rings.map(been),from=dark?night:day;
 dark=on;
 /* daylight is shown with film-like tones, the neon keeps its own */
 R.outputEncoding=on?THREE.LinearEncoding:THREE.sRGBEncoding;R.toneMapping=on?THREE.NoToneMapping:THREE.ACESFilmicToneMapping;R.toneMappingExposure=on?1:.98;
 if(on){if(night)show(night,from);else{show(base,from);nightDraw=cyber();join(outside);night=snap();}}
 else if(day)show(day,from);else{show(base,from);daytime();day=snap();}
 if(on)seaside.visible=false;else{outside.visible=false;scene.fog=haze;}
 cosy.visible=!on;sunAt(on);if(R.getPixelRatio()!==sharp||!on)R.setPixelRatio(on?sharp:[sharp,Math.min(sharp,1),Math.min(sharp,1),Math.min(sharp,.85)][level]);
 [...rings,...picksSign].forEach(o=>{o.material.needsUpdate=true;});glowing.forEach(m=>{m.needsUpdate=true;});
 room.seen=seen();
 rings.forEach((r,i)=>r.material.color.set(visited[i]?seen():on?edge[room.S[i].id]:lin('#d9734c')));
 document.body.classList.toggle('cy',on);
 drawSigns();
 /* again once the lettering of this look has loaded */
 if(document.fonts)document.fonts.load(on?'700 112px "Chakra Petch"':'600 114px Gabarito').then(drawSigns,()=>{});
};
room.draw=(t,dt)=>{
 signs.forEach(s=>s.tick());
 if(dark){outside.visible=inRoom();ticks.forEach(f=>f(t,dt));nightDraw();}
 else{seaside.visible=inRoom();if(seaside.visible)ease();if(seaside.visible&&!calm)dayTicks.forEach(f=>f(t));const d=cam.position.length();haze.near=d+12;haze.far=d+84;scene.background=seaside.visible?hazeBg:skyBg;R.render(scene,cam);}
};
setLook(!document.documentElement.classList.contains('light'));
[700,1800,4000].forEach(n=>setTimeout(drawSigns,n));
room.setZoom(dark?1.4:1.65);
}
}
