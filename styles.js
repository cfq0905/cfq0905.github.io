/* Other looks for the 3D room. Add ?style=pixel or ?style=cyber to the address to see one. */
{
const style=new URLSearchParams(location.search).get('style'),room=window.room3D;
if(style&&room&&room.scene){
const {THREE,scene,R,cam,bod,rings,sun,lamp,glow,glowing,calm}=room;
const inRoom=()=>location.hash==='#room';
const head=h=>document.head.insertAdjacentHTML('beforeend',h);
head('<link rel="stylesheet" href="styles.css">');
/* the little menu for comparing styles, only shown while a style is in the address */
document.querySelector('#ui').insertAdjacentHTML('beforeend','<nav id="styles" aria-label="Style">'+[['original','Original'],['pixel','Pixel'],['cyber','Cyberpunk']].map(([k,n])=>`<a href="?style=${k}#room"${k===style?' aria-current="true"':''}>${n}</a>`).join('')+'</nav>');

/* helpers */
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,pick=a=>a[rnd()*a.length|0];
const canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c;};
const tex=(c,crisp,rx,ry)=>{const t=new THREE.CanvasTexture(c);if(crisp){t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;}t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||1);return t;};
const basic=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c},o||{}));
const add=(geo,m,x,y,z,par)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);(par||scene).add(o);return o;};
const box=(w,h,d,m,x,y,z,par)=>add(new THREE.BoxGeometry(w,h,d),m,x,y+h/2,z,par);
const meshes=[];scene.traverse(o=>{if(o.isMesh)meshes.push({o,hex:'#'+o.material.color.getHexString(),g:o.geometry.parameters||{}});});
const find=(hex,test)=>meshes.filter(m=>m.hex===hex&&(!test||test(m.g,m.o)));
const floor=find('#d9a066')[0].o,floorLines=find('#c48a52',g=>g.depth===14),wallB=find('#3b5878')[0].o,wallL=find('#34506e')[0].o;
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

const pixel=()=>{
 document.body.classList.add('px');
 fonts('family=Pixelify+Sans:wght@400..700&family=VT323',['600 18px "Pixelify Sans"','20px VT323']);
 scene.background=new THREE.Color('#79b84a');
 hemi.color.set('#fff6e0');hemi.groundColor.set('#a98a6a');hemi.intensity=.62;sun.color.set('#ffe9bd');sun.intensity=.55;lamp.intensity=.3;glow.intensity=.1;
 R.shadowMap.type=THREE.BasicShadowMap;Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,far:60});sun.position.set(12,24,10);sun.shadow.camera.updateProjectionMatrix();

 /* light falls in four flat steps, like shaded pixel art */
 const g=new THREE.DataTexture(new Uint8Array([95,150,215,255]),4,1,THREE.LuminanceFormat);g.magFilter=g.minFilter=THREE.NearestFilter;g.needsUpdate=true;
 const toon=(c,o)=>new THREE.MeshToonMaterial(Object.assign({color:c,gradientMap:g},o||{}));
 const wood={'#8c5a3c':'#a8622c','#6b4430':'#7d431d','#c79a63':'#c98f4e','#f2e6d0':'#b5713a','#fbf7ef':'#c98645','#6d7f8c':'#b87a42','#4a5864':'#7d431d','#1b1b1f':'#6e3417','#26262b':'#8a4720','#3a2a20':'#5c2c12','#7a5c3e':'#8f7a3c'};
 const col=Object.assign({'#e4572e':'#c93f2b','#3ec6b8':'#3f9e8c','#f2c14e':'#f0b93a','#ff8a3d':'#e87a30','#e9eef0':'#f3ead2','#fff3e3':'#fbeed2','#e6e9eb':'#efe6cf'},wood);
 meshes.forEach(({o,hex})=>{if(o.material.isMeshBasicMaterial||glowing.includes(o.material))return;const q=o.material;o.material=toon(col[hex]||hex,{side:q.side,transparent:q.transparent,opacity:q.opacity,depthWrite:q.depthWrite});});

 const sea=find('#2a86b8')[0].o;sea.material=toon('#4aa3d8',{transparent:true,opacity:.72,depthWrite:false});
 /* pixel textures, 16 dots for every step of floor */
 const dot=(q,c,x,y,w,h)=>{q.fillStyle=c;q.fillRect(x|0,y|0,w||1,h||1);};
 floor.material=toon('#ffffff',{map:tex(canvas(224,224,q=>{
  for(let i=0;i<14;i++){dot(q,pick(['#c4905c','#bb8651','#cb9966']),i*16,0,16,224);
   let y=-(rnd()*60|0);while(y<224){const h=44+rnd()*40|0;dot(q,pick(['#c4905c','#bb8651','#cb9966','#bf8b56']),i*16,y,16,h);dot(q,'#93562a',i*16,y+h-1,16,1);dot(q,'#d8aa78',i*16+1,y,14,1);dot(q,'#7d4720',i*16+3,y+h-4,1,1);dot(q,'#7d4720',i*16+12,y+h-4,1,1);
    for(let k=0;k<7;k++)dot(q,'#ab7544',i*16+2+rnd()*11,y+4+rnd()*(h-10),1,3+rnd()*6);y+=h;}
   dot(q,'#93562a',i*16,0,1,224);}
 }),true)});
 floorLines.forEach(m=>m.o.visible=false);
 const paper=w=>toon('#ffffff',{map:tex(canvas(w,64,q=>{
  dot(q,'#efd391',0,0,w,64);for(let x=0;x<w;x+=16)dot(q,'#e8c780',x,0,8,64);
  for(let x=4;x<w;x+=16)for(let y=9;y<40;y+=12){const k=(x/16|0)%2*6;dot(q,'#d0703c',x-1,y+k,3,1);dot(q,'#d0703c',x,y+k-1,1,3);dot(q,'#fff0c0',x,y+k);dot(q,'#7f9b45',x,y+k+2,1,2);}
  dot(q,'#8a4c22',0,0,w,3);dot(q,'#c07b40',0,1,w,1);
  dot(q,'#a8622f',0,42,w,22);for(let x=0;x<w;x+=8){dot(q,'#7b421d',x,42,1,22);dot(q,'#bd763c',x+1,45,1,18);}
  dot(q,'#6e3817',0,41,w,1);dot(q,'#d0914f',0,42,w,2);dot(q,'#6e3817',0,44,w,1);
 }),true)});
 const trim=toon('#8a4c22');
 wallB.material=[trim,trim,trim,trim,paper(229),trim];wallL.material=[paper(229),trim,trim,trim,trim,trim];

 /* a pumpkin instead of the beanbag, and a straw hat for the robot */
 bean.material=toon('#e67e22');for(let i=0;i<8;i++){const a=i*Math.PI/4,b=add(new THREE.SphereGeometry(.34,8,8),toon(i%2?'#ee8c2c':'#d9701a'),4.5+Math.cos(a)*.5,.42,1.2+Math.sin(a)*.5);b.scale.y=1.15;b.castShadow=true;}
 box(.14,.34,.14,toon('#5f7f2e'),4.5,.86,1.2);
 const hat=new THREE.Group();hat.position.set(0,1.2,-.05);hat.rotation.x=-.32;bod.add(hat);const straw=toon('#efc65a');[[.46,.46,.05,0],[.25,.29,.22,.04]].forEach(([a,b,h,y])=>{add(new THREE.CylinderGeometry(a,b,h,14),straw,0,y+h/2,0,hat).castShadow=true;});add(new THREE.CylinderGeometry(.295,.3,.07,14),toon('#c93f2b'),0,.085,0,hat);

 /* the garden */
 const grass=canvas(128,128,q=>{dot(q,'#79b84a',0,0,128,128);for(let i=0;i<330;i++)dot(q,pick(['#6cab40','#86c455','#6fae43']),rnd()*127,rnd()*127,1+rnd()*2,1);
  for(let i=0;i<46;i++){const x=rnd()*122,y=rnd()*120;dot(q,'#579436',x,y+1,1,2);dot(q,'#579436',x+2,y,1,3);dot(q,'#94d062',x+1,y+1,1,2);}});
 const lawn=add(new THREE.PlaneGeometry(112,112),toon('#ffffff',{map:tex(grass,true,14,14)}),0,-.26,0);lawn.rotation.x=-Math.PI/2;lawn.receiveShadow=true;
 const G=(x,z)=>{const p=new THREE.Group();p.position.set(x,-.26,z);outside.add(p);return p;};
 const sh=o=>{o.castShadow=o.receiveShadow=true;return o;};
 const bark=toon('#7a4a26'),leaf=['#3f8f3c','#4fa445','#2f7a35'].map(c=>toon(c)),blossom=['#f29bb8','#f7b6cb','#e684a6'].map(c=>toon(c));
 const tree=(x,z,s,pink)=>{const p=G(x,z),L=pink?blossom:leaf;sh(add(new THREE.CylinderGeometry(.22*s,.32*s,1.5*s,8),bark,0,.75*s,0,p));
  [[0,2.1,0,1.15],[.75,1.75,.2,.8],[-.7,1.8,.3,.8],[.1,1.7,.8,.78],[-.1,1.8,-.75,.8],[0,2.95,0,.75]].forEach(([a,b,c,r],i)=>sh(add(new THREE.IcosahedronGeometry(r*s,1),L[i%3],a*s,b*s,c*s,p)));};
 [[-10.5,-9,1.35],[-10,-3,1.2,1],[-10.7,3,1.35],[-10,9,1.25],[-5,-10.2,1.3,1],[1,-10.6,1.4],[7,-10.3,1.25],[12,-10,1.4,1],[-15,-5,1.5],[-15,1,1.5,1],[-15,7,1.45],[-14,-12,1.6],[-8,-15,1.5],[-1,-15.5,1.5,1],[6,-15,1.6],[14,-14.5,1.6],[-14,13,1.4,1],[18,-8,1.4]].forEach(a=>tree(...a));
 /* vegetable patch */
 const soil=toon('#8a5630'),soil2=toon('#6f4223');box(5,.08,7.4,soil,11.2,-.27,-1,outside).receiveShadow=true;
 for(let r=0;r<4;r++){box(.75,.12,7,soil2,9.4+r*1.2,-.24,-1,outside).receiveShadow=true;
  for(let k=0;k<7;k++){const p=G(9.4+r*1.2,-4.1+k*1.03);p.position.y=-.12;
   [[-.12,0],[.12,0],[0,.12]].forEach(([a,b])=>{const l=sh(add(new THREE.ConeGeometry(.09,.42,5),leaf[(r+k)%2],a,.2,b,p));l.rotation.z=-a*3;});
   if(r%2===0)sh(add(new THREE.SphereGeometry(.14,8,6),toon(r?'#d93b3b':'#f2efe6'),0,.12,.16,p));else if(r===3)sh(add(new THREE.SphereGeometry(.17,8,6),toon('#e67e22'),0,.12,.14,p));}}
 /* pond, fence, flowers */
 const stone=toon('#a7a596'),pond=add(new THREE.CylinderGeometry(2.5,2.5,.06,18),toon('#4aa3d8'),-2.5,-.24,11.2,outside);pond.scale.x=1.35;pond.receiveShadow=true;
 for(let i=0;i<22;i++){const a=i/22*Math.PI*2,s=sh(add(new THREE.IcosahedronGeometry(.3+rnd()*.14,0),stone,-2.5+Math.cos(a)*3.5,-.18,11.2+Math.sin(a)*2.65,outside));s.scale.y=.6;}
 const glint=[0,1,2,3].map(i=>box(.7,.02,.09,basic('#a9dcf5'),-3.8+i*.9,-.2,10.4+(i*1.3)%2,outside));glint.forEach(o=>{o.userData.live=true;});
 [[-3.5,10.6],[-1.3,12]].forEach(([x,z])=>add(new THREE.CylinderGeometry(.34,.34,.04,9),leaf[1],x,-.18,z,outside));
 for(let i=0;i<8;i++){const z=-5.3+i*1.4;sh(box(.16,.8,.16,bark,14.3,-.26,z,outside));if(i<7)[.2,.46].forEach(y=>sh(box(.08,.1,1.4,toon('#a8622c'),14.3,y-.2,z+.7,outside)));}
 for(let i=0;i<70;i++){const x=-9+rnd()*28,z=-9+rnd()*28;if((x<7.6&&z<7.6)||(x>8&&x<14.6&&z>-5.5&&z<3.5)||(x>-6.6&&x<1.6&&z>8&&z<14.2))continue;const p=G(x,z);box(.05,.2,.05,leaf[0],0,0,0,p);box(.18,.12,.18,toon(pick(['#f7f3e3','#f2c43c','#e0567a','#a77be0'])),0,.18,0,p);}
 for(let i=0;i<5;i++){const s=box(1,.06,.85,stone,8.1+i*1.15,-.27,5+Math.sin(i)*.25,outside);s.rotation.y=i;s.receiveShadow=true;}
 /* two chickens */
 [[9.5,7.5,'#fbf7ea'],[4,9.5,'#b5713a']].forEach(([x,z,c],n)=>{const p=G(x,z),m=toon(c);sh(add(new THREE.SphereGeometry(.3,9,7),m,0,.38,0,p)).scale.z=1.2;sh(add(new THREE.SphereGeometry(.17,8,6),m,0,.7,.27,p));box(.06,.12,.16,toon('#d6352b'),0,.82,.27,p);box(.08,.07,.12,toon('#f0a92e'),0,.64,.46,p);[-.1,.1].forEach(a=>box(.05,.16,.05,toon('#e0922a'),a,0,0,p));
  p.traverse(o=>{o.userData.live=true;});
  let a=n*2,go=0,wait=n;if(!calm)ticks.push((t,dt)=>{if(go>0){go-=dt;p.position.x+=Math.sin(a)*dt*.8;p.position.z+=Math.cos(a)*dt*.8;p.position.y=-.26+Math.abs(Math.sin(t*14))*.06;}else if((wait-=dt)<0){wait=1+Math.random()*3;go=.6+Math.random();a=Math.atan2(x-p.position.x,z-p.position.z)+(Math.random()-.5)*2.4;p.rotation.y=a;}p.rotation.x=go>0?0:Math.max(0,Math.sin(t*3+n))*.35;});});
 if(!calm)ticks.push(t=>glint.forEach((o,i)=>{o.visible=Math.sin(t*2+i*1.7)>-.3;}));
 rings.forEach(r=>r.material.color.set('#fff2b0'));

 /* draw small, then enlarge with hard edges, dark outlines and fewer colours */
 let rt=null,W=0,H=0;
 const u={c:{value:null},d:{value:null},n:{value:new THREE.Vector2()},s:{value:new THREE.Vector2()},near:{value:cam.near},far:{value:cam.far}};
 const post=pass(u,`uniform sampler2D c,d;uniform vec2 n,s;uniform float near,far;
 float z(vec2 p){return near*far/(far-(far-near)*texture2D(d,p).x);}
 void main(){vec2 k=floor(u*s*n),p=(k+.5)/n,x=vec2(1./n.x,0.),y=vec2(0.,1./n.y);vec3 a=texture2D(c,p).rgb;float o=z(p);
 float e=max(z(p+x)+z(p-x),z(p+y)+z(p-y))-2.*o;if(e>.016*o)a*=vec3(.5,.4,.42);
 float b=mod(k.x+k.y,2.)*.5-.25;a=mix(vec3(dot(a,vec3(.3,.59,.11))),a,1.12);a=floor(a*15.+.5+b*.55)/15.;gl_FragColor=vec4(a,1.);}`);
 room.draw=()=>{const w=innerWidth,h=innerHeight;if(w!==W||h!==H){W=w;H=h;const px=w<=640?2:3,a=Math.ceil(w/px),b=Math.ceil(h/px);if(rt)rt.dispose();
   rt=new THREE.WebGLRenderTarget(a,b,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});rt.depthTexture=new THREE.DepthTexture(a,b,THREE.UnsignedIntType);
   u.c.value=rt.texture;u.d.value=rt.depthTexture;u.n.value.set(a,b);u.s.value.set(w/(a*px),h/(b*px));}
  R.setRenderTarget(rt);R.render(scene,cam);blit(post,null);};
};

const cyber=()=>{
 document.body.classList.add('cy');
 fonts('family=Chakra+Petch:wght@400;600;700',['600 15px "Chakra Petch"','700 30px "Chakra Petch"']);
 const CY='#00e5ff',PK='#ff2a8a',YE='#fcee0a',RD='#ff3b3b',NIGHT='#0a0c1e';
 scene.background=new THREE.Color(NIGHT);scene.fog=new THREE.Fog(NIGHT,30,72);
 hemi.color.set('#8a9cff');hemi.groundColor.set('#2a1040');hemi.intensity=.5;sun.color.set('#9fb4ff');sun.intensity=.32;
 lamp.color.set(CY);lamp.intensity=1.1;lamp.distance=8;glow.color.set(CY);glow.intensity=.5;
 [[PK,2,3,-4.5,1.3],[YE,-5,3.2,4.6,.7],[RD,5.6,2.5,-5.2,.9],[CY,5.2,2.6,4.8,.8],[PK,-5.3,2.6,-2.6,.7]].forEach(([c,x,y,z,i])=>{const l=new THREE.PointLight(c,i,7);l.position.set(x,y,z);scene.add(l);});
 const col={'#8c5a3c':'#2a3052','#6b4430':'#1b2040','#c79a63':'#1c2140','#f2e6d0':'#262c4e','#fbf7ef':'#232949','#6d7f8c':'#2c3357','#4a5864':'#1b2040','#1b1b1f':'#12142a','#26262b':'#1c2042','#3a2a20':'#1a1d38','#7a5c3e':'#1a1d38','#cfd8dc':'#4a5484','#e4572e':'#e8246f','#3ec6b8':'#12c4e0','#f2c14e':'#f2dc12','#ff8a3d':'#ff8a1f','#e9eef0':'#c9d3ff','#fff3e3':'#dfe6ff','#66758a':'#2b3154','#7dbb74':'#1d7a6a','#4b9457':'#0fb58f','#5da862':'#14d1a0','#5fae5a':'#14c896','#4e9a4a':'#0fae84'};
 meshes.forEach(({o,hex})=>{if(o.material.isMeshBasicMaterial||glowing.includes(o.material))return;const m=o.material.clone();if(col[hex])m.color.set(col[hex]);m.roughness=Math.min(m.roughness,.5);o.material=m;});
 {const l=new THREE.PointLight('#cfe0ff',.75,3.2);l.position.set(.9,2,.9);scene.add(l);l.position.set(0,2.3,.8);bod.add(l);}
 glowing[0].emissive.set(CY);glowing[1].emissive.set(CY);

 /* dark floor with the neon lights reflected in it */
 const tile=canvas(1024,1024,q=>{q.fillStyle='#05060f';q.fillRect(0,0,1024,1024);
  const at=(x,z)=>[(x+7)/14*1024,(z+7)/14*1024],spot=(x,z,r,c,sx)=>{const [a,b]=at(x,z);q.save();q.translate(a,b);q.scale(sx||1,1);const g=q.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(-r,-r,r*2,r*2);q.restore();};
  q.globalCompositeOperation='lighter';spot(-4,-5,270,'rgba(0,190,230,.5)',1.1);spot(2,-5,280,'rgba(230,20,120,.5)',1.1);spot(5.8,-5.4,190,'rgba(240,40,40,.5)',.8);spot(-5.6,5,230,'rgba(220,200,0,.32)',.8);spot(-5.6,-2.4,210,'rgba(230,20,120,.35)',.8);spot(5.1,4.8,260,'rgba(0,190,230,.42)');spot(-5.4,2,190,'rgba(0,190,230,.25)',.8);
  q.globalCompositeOperation='source-over';for(let i=0;i<=14;i++){q.fillStyle='rgba(90,120,220,.28)';q.fillRect(i*73.14-1,0,2,1024);q.fillRect(0,i*73.14-1,1024,2);}});
 const dark=new THREE.MeshStandardMaterial({color:'#12152a',roughness:.5});
 floor.material=[dark,dark,new THREE.MeshStandardMaterial({color:'#1a1e38',roughness:.35,metalness:.3,emissive:'#ffffff',emissiveMap:tex(tile),emissiveIntensity:.62}),dark,dark,dark];
 floorLines.forEach(m=>m.o.visible=false);
 const panels=canvas(1024,288,(q,w,h)=>{q.fillStyle='#1b2042';q.fillRect(0,0,w,h);for(let x=0;x<w;x+=128){q.fillStyle=x%256?'#1e2449':'#191d3c';q.fillRect(x+3,3,122,h-6);q.fillStyle='#10132a';q.fillRect(x,0,3,h);q.fillStyle='#2b3264';for(let k=0;k<4;k++)q.fillRect(x+12,h-60+k*9,40,3);}q.fillStyle='#10132a';q.fillRect(0,92,w,3);});
 const wall=new THREE.MeshStandardMaterial({color:'#ffffff',map:tex(panels),roughness:.55});
 wallB.material=[dark,dark,dark,dark,wall,dark];wallL.material=[wall,dark,dark,dark,dark,dark];
 /* neon tubes */
 const tube=(w,h,d,c,x,y,z,par)=>box(w,h,d,basic(c,{fog:false}),x,y,z,par);
 tube(14,.06,.06,CY,0,3.66,-6.96);tube(.06,.06,14,PK,-6.96,3.66,0);tube(14,.05,.05,CY,0,.27,-6.9);tube(.05,.05,14,PK,-6.9,.27,0);
 tube(14,.07,.07,PK,0,-.12,7.03);tube(.07,.07,14.1,CY,7.03,-.12,0);
 rug.forEach((r,i)=>{r.material=new THREE.MeshStandardMaterial({color:['#171b36','#1f2446','#171b36'][i],roughness:.6});});
 [[2.95,YE],[2.1,PK]].forEach(([r,c])=>{const o=add(new THREE.TorusGeometry(r,.035,6,72),basic(c),1,.07,1);o.rotation.x=Math.PI/2;});
 /* every bigger box gets a thin glowing outline in the colour of its corner */
 const edge={ai:CY,music:PK,about:PK,robot:YE,projects:CY,trophy:YE,contact:RD},em={};
 meshes.forEach(({o,g})=>{const st=o.userData.st;if(!st||o.parent!==scene||!g.width||!g.depth||Math.max(g.width,g.height,g.depth)<.6)return;o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry),em[st]=em[st]||new THREE.LineBasicMaterial({color:edge[st],transparent:true,opacity:.75})));});
 bean.material=new THREE.MeshStandardMaterial({color:'#5a1fd0',roughness:.35,emissive:'#3a0fa0',emissiveIntensity:.5});
 rings.forEach(r=>r.material.color.set(YE));
 /* robot: visor strip and glowing belt */
 tube(.36,.05,.02,CY,0,1.03,.365,bod);const belt=add(new THREE.TorusGeometry(.345,.025,6,28),basic(PK),0,.32,0,bod);belt.rotation.x=Math.PI/2;

 /* night city through the window */
 const lights=(q,w,h,n)=>{for(let i=0;i<n;i++){q.fillStyle=pick(['#ffd98a','#8fe9ff','#ff9ccb','#fff3c8']);q.fillRect(rnd()*w,rnd()*h,3,4);}};
 pane.material=basic('#ffffff',{map:tex(canvas(256,150,(q,w,h)=>{const g=q.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1a0f45');g.addColorStop(1,'#a01f7a');q.fillStyle=g;q.fillRect(0,0,w,h);for(let x=0;x<w;x+=22){const b=40+rnd()*70;q.fillStyle='#0b0c22';q.fillRect(x,h-b,20,b);q.save();q.beginPath();q.rect(x+3,h-b+5,14,b);q.clip();lights(q,w,h,260);q.restore();}}))});
 clouds.forEach(m=>m.o.visible=false);sunny.material=basic('#ffb3dc');
 /* name sign on top of the wall */
 const sign=canvas(1024,150,(q,w,h)=>{q.font='700 118px "Chakra Petch",Arial,sans-serif';});
 const st=tex(sign),drawSign=()=>{const q=sign.getContext('2d');q.clearRect(0,0,1024,150);q.font='700 112px "Chakra Petch",Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillStyle=YE;q.fillText('CHON FENG QI',512,80);st.needsUpdate=true;};
 drawSign();setTimeout(drawSign,1500);setTimeout(drawSign,4000);
 add(new THREE.PlaneGeometry(7.2,1.05),basic('#ffffff',{map:st,transparent:true,fog:false}),0,4.5,-7.05);
 [-3.2,3.2].forEach(x=>box(.08,.9,.08,dark,x,3.7,-7.15));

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
 room.draw=()=>{const s=R.getDrawingBufferSize(new THREE.Vector2());if(s.x!==W||s.y!==H){W=s.x;H=s.y;[main,a,b].forEach(r=>r&&r.dispose());main=R.capabilities.isWebGL2?new THREE.WebGLMultisampleRenderTarget(W,H):new THREE.WebGLRenderTarget(W,H);a=RT(Math.ceil(W/4),Math.ceil(H/4));b=RT(Math.ceil(W/4),Math.ceil(H/4));}
  R.setRenderTarget(main);R.render(scene,cam);ub.c.value=main.texture;blit(bright,a);
  [1,2.4].forEach(k=>{uh.c.value=a.texture;uh.d.value.set(k*4/W,0);blit(blur,b);uh.c.value=b.texture;uh.d.value.set(0,k*4/H);blit(blur,a);});
  uc.c.value=main.texture;uc.b.value=a.texture;blit(mixed,null);};
};

/* pieces that never move are joined by colour, so slower laptops have far less to draw */
const join=root=>{root.updateMatrixWorld(true);const by=new Map();root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.userData.live&&!Array.isArray(o.material)){const k=(o.material.type+o.material.color.getHex()+o.castShadow+o.receiveShadow+(o.material.map?o.id:''));(by.get(k)||by.set(k,[]).get(k)).push(o);}});
 by.forEach(list=>{if(list.length<2)return;const P=[],N=[];list.forEach(o=>{const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld);P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);o.parent.remove(o);});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));const m=new THREE.Mesh(g,list[0].material);m.castShadow=list[0].castShadow;m.receiveShadow=list[0].receiveShadow;root.add(m);});};
if(style==='pixel')pixel();
if(style==='cyber')cyber();
join(outside);
if(room.draw){room.setZoom(1.3);const d=room.draw;room.draw=(t,dt)=>{outside.visible=inRoom();ticks.forEach(f=>f(t,dt));d();};}
}
}
