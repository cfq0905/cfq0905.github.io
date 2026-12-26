/* The two looks of the 3D room. room.js builds the bright room, this file adds the wall signs and, for dark mode, the neon colours and the city. */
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
  /* by day a visited sign turns dark blue, at night it goes dim */
  q.fillStyle=dark?'#080a1a':v?'#141b2d':'#ffffff';
  if(dark){q.fillRect(x,6,w,164);q.strokeStyle=edge[s.id];q.lineWidth=8;q.strokeRect(x+4,10,w-8,156);}
  else{const r=22,y=6,h=164;q.beginPath();q.moveTo(x+r,y);q.arcTo(x+w,y,x+w,y+h,r);q.arcTo(x+w,y+h,x,y+h,r);q.arcTo(x,y+h,x,y,r);q.arcTo(x,y,x+w,y,r);q.fill();}
  q.fillStyle=dark||v?'#f2f6ff':'#141b2d';
  q.fillText(s.name,512,94);t.needsUpdate=true;};
 if(s.id==='projects'){o.position.set(0,2.98,-.8);room.table.add(o);[-.8,.8].forEach(x=>poles.push(box(.05,2,.05,new THREE.MeshStandardMaterial({color:'#8c5a3c'}),x,.72,-.84,room.table)));}
 else if(s.lbl[0]<-6.5){o.position.set(-6.88,3.84,s.lbl[2]);o.rotation.y=Math.PI/2;scene.add(o);}
 else{o.position.set(s.lbl[0],3.84,-6.88);scene.add(o);}
 o.userData.st=s.id;room.picks.push(o);
 const y=o.position.y;
 /* once visited, a sign goes dim at night and dark blue by day */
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
const join=root=>{root.updateMatrixWorld(true);const by=new Map();root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.userData.live&&!Array.isArray(o.material)){const k=(o.material.type+o.material.color.getHex()+o.castShadow+o.receiveShadow+(o.material.map?o.id:''));(by.get(k)||by.set(k,[]).get(k)).push(o);}});
 by.forEach(list=>{if(list.length<2)return;const P=[],N=[];list.forEach(o=>{const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld);P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);o.parent.remove(o);});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));const m=new THREE.Mesh(g,list[0].material);m.castShadow=list[0].castShadow;m.receiveShadow=list[0].receiveShadow;root.add(m);});};
/* what each look changes: which pieces show, their materials, and the lights. The night is only built when somebody asks for it */
const lamps=[hemi,sun,lamp,glow],own=new Set([...rings,outside]);
const snap=()=>{const list=new Map();scene.traverse(o=>{if(!own.has(o))list.set(o,[o.visible,o.material]);});
 return {list,bg:scene.background,fog:scene.fog,lamps:lamps.map(l=>[l.color.getHex(),l.groundColor&&l.groundColor.getHex(),l.intensity]),glow:glowing.map(m=>m.emissive.getHex())};};
const show=(s,other)=>{
 if(other)other.list.forEach((v,o)=>{if(!s.list.has(o))o.visible=false;});
 s.list.forEach(([v,m],o)=>{o.visible=v;if(m)o.material=m;});
 scene.background=s.bg;scene.fog=s.fog;
 lamps.forEach((l,i)=>{const [c,g,n]=s.lamps[i];l.color.setHex(c);if(l.groundColor)l.groundColor.setHex(g);l.intensity=n;});
 glowing.forEach((m,i)=>m.emissive.setHex(s.glow[i]));};
const day=snap();let night=null,nightDraw=null;
window.setLook=on=>{
 const visited=rings.map(been);
 dark=on;
 if(on&&!night){nightDraw=cyber();join(outside);night=snap();}
 else show(on?night:day,on?day:night);
 if(!on)outside.visible=false;
 room.seen=seen();
 rings.forEach((r,i)=>r.material.color.set(visited[i]?seen():on?edge[room.S[i].id]:'#ff8a3d'));
 document.body.classList.toggle('cy',on);
 drawSigns();
 /* again once the lettering of this look has loaded */
 if(document.fonts)document.fonts.load(on?'700 112px "Chakra Petch"':'600 114px Gabarito').then(drawSigns,()=>{});
};
room.draw=(t,dt)=>{
 signs.forEach(s=>s.tick());
 if(dark){outside.visible=inRoom();ticks.forEach(f=>f(t,dt));nightDraw();}else R.render(scene,cam);
};
setLook(!document.documentElement.classList.contains('light'));
[700,1800,4000].forEach(n=>setTimeout(drawSigns,n));
room.setZoom(1.4);
}
}
