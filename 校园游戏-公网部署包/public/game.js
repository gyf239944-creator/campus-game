import * as T from './vendor/three.module.js';
const $=s=>document.querySelector(s),scene=new T.Scene();scene.background=new T.Color('#c7e0e9');scene.fog=new T.Fog('#c7e0e9',40,110);
const camera=new T.PerspectiveCamera(45,innerWidth/innerHeight,.1,160),renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;$('#scene').append(renderer.domElement);
scene.add(new T.HemisphereLight(0xe5f5ff,0x7c8262,2.4));const sun=new T.DirectionalLight(0xffecd0,3.2);sun.position.set(-18,32,14);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30});sun.shadow.bias=-.0005;scene.add(sun);
const mat=(c,roughness=.9)=>new T.MeshStandardMaterial({color:c,roughness});
const stone=mat('#c7bea6'),lightStone=mat('#d5cab0'),dark=mat('#303e3c'),paving=mat('#b3b5a7'),grass=mat('#819b69'),wood=mat('#705747'),leaf=mat('#57765a'),gold=mat('#d1ac62');
function box(w,h,d,m,x=0,y=0,z=0,parent=scene){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
function cyl(r,h,m,x,y,z,parent=scene,r2=r){const o=new T.Mesh(new T.CylinderGeometry(r2,r,h,12),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
box(220,.2,220,grass,0,-.45,0);box(40,.24,40,paving,0,-.22,0);
// Subtle joints make the central court readable without external texture files.
const joint=mat('#939e94');for(let i=-20;i<=20;i+=2){box(.025,.012,40,joint,i,-.092,0);box(40,.012,.025,joint,0,-.091,i)}
box(17,.28,13,dark,0,-.06,0);box(16.8,.12,12.8,mat('#b4b4a7'),0,.14,0);
for(let i=0;i<3;i++)box(7.5,.1,1.2,stone,0,-.05+i*.09,7.2-i*.5);
const columns=[[-6,-4],[6,-4],[-6,4],[6,4]];
function plaque(text,w,h){const c=document.createElement('canvas');c.width=256;c.height=768;const ctx=c.getContext('2d');ctx.fillStyle='#e6e0cd';ctx.fillRect(0,0,256,768);ctx.fillStyle='#61665c';ctx.textAlign='center';ctx.font='64px serif';[...text].forEach((s,i)=>ctx.fillText(s,128,100+i*98));const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:new T.CanvasTexture(c),roughness:1}));return mesh}
for(const [x,z] of columns){const g=new T.Group();g.position.set(x,0,z);scene.add(g);box(3,.65,3,dark,0,.45,0,g);box(2.7,.35,2.7,stone,0,.93,0,g);box(2.4,.3,2.4,lightStone,0,1.25,0,g);box(2.12,5.1,2.12,stone,0,3.94,0,g);
 for(let y=1.5;y<6.4;y+=.65){box(2.135,.025,2.135,mat('#aca58f'),0,y,0,g)}
 box(2.5,.42,2.5,lightStone,0,6.65,0,g);box(2.72,.24,2.72,stone,0,6.98,0,g);box(2.4,.45,2.4,stone,0,7.25,0,g);box(2.9,.22,2.9,lightStone,0,7.58,0,g);
 for(let a=-1;a<=1;a++){box(.42,.24,.42,stone,a*.99,7.78,1.12,g);box(.42,.24,.42,stone,a*.99,7.78,-1.12,g);box(.42,.24,.42,stone,1.12,7.78,a*.99,g);box(.42,.24,.42,stone,-1.12,7.78,a*.99,g)}
 for(let a=-1;a<=1;a++){const motif=box(.32,.32,.1,lightStone,a*.62,7.22,1.22,g);motif.rotation.z=Math.PI/4}
 cyl(.1,.58,dark,-.55,5.15,1.12,g);cyl(.065,.4,gold,-.55,5.15,1.13,g);box(.3,.1,.25,dark,-.55,5.5,1.16,g);
 if(x===6&&z===4){const p=plaque('校园记忆长存',.65,3.8);p.position.set(.38,4.13,1.073);g.add(p)}
}
const flowerMats=['#dfb925','#d76f36','#cf4a4c'].map(c=>mat(c));for(const [x,z]of columns){for(let i=0;i<24;i++){const angle=i/24*Math.PI*2,fx=x+Math.cos(angle)*1.75,fz=z+Math.sin(angle)*1.75;cyl(.13,.23,mat('#70472f'),fx,.32,fz);cyl(.035,.25,leaf,fx,.53,fz);const f=new T.Mesh(new T.IcosahedronGeometry(.14,0),flowerMats[i%3]);f.position.set(fx,.7,fz);scene.add(f)}}
for(const x of [-11,11])for(const z of [-8,0,8]){box(2.8,.15,.8,wood,x,.58,z);for(const a of [-1,1])box(.13,.55,.55,dark,x+a,.25,z);box(2.8,.55,.1,wood,x,.99,z-.38)}
for(let i=0;i<18;i++){const angle=i/18*Math.PI*2,x=Math.cos(angle)*26,z=Math.sin(angle)*26;cyl(.2,3.7,wood,x,1.4,z);for(let a=0;a<3;a++){const crown=new T.Mesh(new T.IcosahedronGeometry(1.9-a*.3,1),leaf);crown.position.set(x+(a-1)*.6,3.7+a*.6,z);crown.castShadow=true;scene.add(crown)}}
for(let i=0;i<6;i++){const x=-28+i*11;box(8,7+i%3*2,5,mat(i%2?'#a6b4ad':'#bfbfaf'),x,3,-35);for(let a=-2;a<=2;a++)for(let b=0;b<3;b++)box(.8,.9,.03,mat('#718e98'),x+a*1.35,1+b*2,-32.48)}
const avatars=new Map();let me=null,credentials=null,events=null,gender='male',joined=false,connected=false,joining=false;
const keys=new Set();let yaw=.55,pitch=.65,distance=19,drag=null,jumpV=0,action='idle',waveUntil=0,lastSend=0,inFlight=false;
function avatar(p){const g=new T.Group(),shirt=mat(p.gender==='female'?'#bd746a':'#5e8f99'),skin=mat('#edc4a2'),hair=mat('#403b37'),pants=mat('#48585d');const torso=box(.48,.65,.3,shirt,0,1.03,0,g);box(.36,.4,.34,skin,0,1.57,0,g);box(.4,.16,.39,hair,0,1.8,0,g);if(p.gender==='female')box(.43,.37,.18,hair,0,1.58,-.16,g);
 const arms=[box(.15,.6,.18,shirt,-.34,1.02,0,g),box(.15,.6,.18,shirt,.34,1.02,0,g)];const legs=[box(.19,.65,.22,pants,-.14,.4,0,g),box(.19,.65,.22,pants,.14,.4,0,g)];for(const x of [-.085,.085])box(.045,.045,.02,hair,x,1.6,.18,g);
 const label=document.createElement('div');label.className='nameplate'+(p.id===credentials?.id?' me':'');label.textContent=p.name;$('#labels').append(label);scene.add(g);const a={g,arms,legs,torso,label,target:p};g.position.set(p.x,.2,p.z);avatars.set(p.id,a);return a}
function updatePlayers(list){$('#count').textContent=list.length+' 人';const ids=new Set(list.map(p=>p.id));for(const [id,a]of avatars)if(!ids.has(id)&&id!==credentials?.id){scene.remove(a.g);a.label.remove();a.g.traverse(o=>{o.geometry?.dispose();if(o.material)o.material.dispose()});avatars.delete(id)}for(const p of list){let a=avatars.get(p.id)||avatar(p);a.target=p}}
function status(ok){connected=ok;$('#connection').textContent=ok?'已连接广场':joined?'连接中 · 暂停移动':'等待进入';$('#lamp').classList.toggle('on',ok)}
function toast(text){$('#toast').textContent=text;$('#toast').style.display='block';setTimeout(()=>$('#toast').style.display='none',2600)}
async function api(route,data){const r=await fetch('/api/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});if(!r.ok)throw Error(r.status===503?'广场已满，请稍后重试':'连接失败，请确认服务已启动');return r.status===204?null:r.json()}
for(const b of document.querySelectorAll('.choice'))b.onclick=()=>{gender=b.dataset.gender;for(const c of document.querySelectorAll('.choice')){c.classList.toggle('selected',c===b);c.setAttribute('aria-pressed',String(c===b))}};
$('#join').onsubmit=async e=>{e.preventDefault();if(joining)return;joining=true;$('#enter').disabled=true;$('#error').textContent='';try{credentials=await api('join',{name:$('#name').value,gender});me={...credentials.player};avatar(me);joined=true;$('#welcome').hidden=true;$('#intro').hidden=true;$('#playing').hidden=false;events=new EventSource(`/api/events?id=${credentials.id}&token=${credentials.token}`);events.addEventListener('players',e=>{status(true);updatePlayers(JSON.parse(e.data))});events.onerror=()=>status(false);try{localStorage.setItem('campus-name',me.name)}catch{};toast('欢迎来到四柱广场')}catch(e){$('#error').textContent=e.message}finally{joining=false;$('#enter').disabled=false}};
try{$('#name').value=localStorage.getItem('campus-name')||''}catch{}
function sit(){if(!joined||me.y>.01)return;action=action==='sit'?'idle':'sit';$('#sit').classList.toggle('active',action==='sit');$('#sit').innerHTML=(action==='sit'?'站立':'坐下')+' <kbd>E</kbd>'}
function jump(){if(joined&&connected&&me.y<=.01){action='jump';jumpV=6;$('#sit').classList.remove('active')}}
$('#sit').onclick=sit;$('#jump').onclick=jump;$('#wave').onclick=()=>{waveUntil=performance.now()+1800;action='wave'};$('#reset').onclick=()=>{if(joined)toast('请步行返回四柱之间；重新进入可回到中央');yaw=.55;pitch=.65;distance=19};
function leave(){if(credentials)navigator.sendBeacon('/api/leave',JSON.stringify({id:credentials.id,token:credentials.token}))}$('#exit').onclick=()=>{leave();location.reload()};addEventListener('pagehide',leave);
addEventListener('keydown',e=>{if(!joined||/INPUT|TEXTAREA/.test(e.target.tagName))return;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();keys.add(e.code);if(!e.repeat){if(e.code==='KeyE')sit();if(e.code==='Space')jump();if(e.code==='KeyF')$('#wave').click()}});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
for(const b of document.querySelectorAll('[data-key]')){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)};b.onpointerup=b.onpointercancel=()=>keys.delete(b.dataset.key)}
renderer.domElement.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId)};renderer.domElement.onpointerup=renderer.domElement.onpointercancel=()=>drag=null;renderer.domElement.onpointermove=e=>{if(drag){yaw-=(e.clientX-drag.x)*.005;pitch=T.MathUtils.clamp(pitch+(e.clientY-drag.y)*.004,.2,1.2);drag={x:e.clientX,y:e.clientY}}};renderer.domElement.onwheel=e=>{distance=T.MathUtils.clamp(distance+e.deltaY*.015,7,35)};
function clear(x,z){return Math.abs(x)<18&&Math.abs(z)<18&&!columns.some(([a,b])=>Math.abs(x-a)<1.65&&Math.abs(z-b)<1.65)}
let previous=performance.now();const target=new T.Vector3(),v=new T.Vector3();
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-previous)/1000,.05);previous=now;
 if(joined&&connected){let dx=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft')),dz=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'));
 if(keys.has('KeyQ'))me.rotation+=dt*2.5;if(keys.has('KeyR'))me.rotation-=dt*2.5;
 if((dx||dz)&&action!=='sit'){const l=Math.hypot(dx,dz);dx/=l;dz/=l;const vx=dx*Math.cos(yaw)-dz*Math.sin(yaw),vz=-dx*Math.sin(yaw)-dz*Math.cos(yaw);const nx=me.x+vx*dt*4,nz=me.z+vz*dt*4;if(clear(nx,me.z))me.x=nx;if(clear(me.x,nz))me.z=nz;me.rotation=Math.atan2(vx,vz);action=me.y>0?'jump':'walk'}else if(action==='walk'||action==='wave'&&now>waveUntil)action='idle';
 if(jumpV||me.y>0){jumpV-=dt*16;me.y=Math.max(0,me.y+jumpV*dt);if(me.y===0){jumpV=0;if(action==='jump')action='idle'}}
 if(now-lastSend>100&&!inFlight){lastSend=now;inFlight=true;api('state',{id:credentials.id,token:credentials.token,...me,action}).catch(()=>status(false)).finally(()=>inFlight=false)}
 }
 for(const [id,a]of avatars){const p=id===credentials?.id?{...me,action}:a.target;const alpha=1-Math.exp(-dt*14);a.g.position.lerp(new T.Vector3(p.x,.2+p.y,p.z),id===credentials?.id?1:alpha);let delta=Math.atan2(Math.sin(p.rotation-a.g.rotation.y),Math.cos(p.rotation-a.g.rotation.y));a.g.rotation.y+=delta*alpha;const walk=p.action==='walk'?Math.sin(now*.012)*.65:0;
 a.legs.forEach((o,i)=>{o.rotation.x=p.action==='sit'?-Math.PI/2:walk*(i?1:-1);o.position.y=p.action==='sit'?.25:.4;o.position.z=p.action==='sit'?.18:0});a.torso.position.y=p.action==='sit'?.85:1.03;a.arms.forEach((o,i)=>{o.rotation.x=-walk*(i?1:-1);o.rotation.z=p.action==='wave'&&i===1?2.5+Math.sin(now*.013)*.35:0});v.copy(a.g.position);v.y+=2.2;v.project(camera);a.label.style.left=(v.x*.5+.5)*innerWidth+'px';a.label.style.top=(-v.y*.5+.5)*innerHeight+'px';a.label.style.display=v.z<1&&v.z>-1?'block':'none'}
 target.set(joined?me.x:0,joined?1.1:1.8,joined?me.z:0);const d=joined?distance:29;camera.position.lerp(new T.Vector3(target.x+Math.sin(yaw)*d*Math.cos(pitch),target.y+Math.sin(pitch)*d,target.z+Math.cos(yaw)*d*Math.cos(pitch)),1-Math.exp(-dt*5));camera.lookAt(target);renderer.render(scene,camera);
}
camera.position.set(18,20,26);status(false);requestAnimationFrame(animate);addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});

