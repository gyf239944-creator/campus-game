import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const base='http://127.0.0.1:3199';
test('静态页面、真实双人同步、鉴权、碰撞、回城及退出',async()=>{
 const child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT:'3199'},stdio:'pipe'});
 try{
 await new Promise((resolve,reject)=>{child.stdout.once('data',resolve);child.once('error',reject);child.once('exit',c=>reject(Error('启动失败 '+c)))});
 const post=async(route,data)=>fetch(base+'/api/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
 for(const file of ['/','/game.js','/style.css','/vendor/three.module.js','/reference.jpg'])assert.equal((await fetch(base+file)).status,200,file);
 assert.equal((await post('join',{name:' '})).status,400);
 const a=await(await post('join',{name:'测试甲',gender:'male'})).json();
 const b=await(await post('join',{name:'测试乙',gender:'female'})).json();
 assert.notEqual(a.id,b.id);
 assert.equal((await post('state',{id:a.id,token:'bad',x:1,z:0})).status,401);
 const abort=new AbortController();const stream=await fetch(base+`/api/events?id=${b.id}&token=${b.token}`,{signal:abort.signal});const reader=stream.body.getReader();const decoder=new TextDecoder();let buffer='';
 async function nextPlayers(){for(;;){const end=buffer.indexOf('\n\n');if(end>=0){const frame=buffer.slice(0,end);buffer=buffer.slice(end+2);if(frame.startsWith('event: players'))return JSON.parse(frame.split('\ndata: ')[1])}const r=await reader.read();if(r.done)throw Error('连接意外关闭');buffer+=decoder.decode(r.value)}}
 let list=await nextPlayers();assert.equal(list.length,2);assert.equal(list.find(p=>p.id===a.id).name,'测试甲');assert.ok(!('token' in list[0]));
 await post('reset',a);await new Promise(r=>setTimeout(r,180));await post('state',{...a,x:.5,z:0,y:0,rotation:1,action:'wave'});
 for(let i=0;i<10;i++){list=await nextPlayers();if(list.find(p=>p.id===a.id)?.action==='wave')break}
 assert.equal(list.find(p=>p.id===a.id).x,.5);assert.equal(list.find(p=>p.id===a.id).action,'wave');
 await post('state',{...a,x:6,z:4,y:0,rotation:1,action:'idle'});
 for(let i=0;i<10;i++){list=await nextPlayers();if(list.find(p=>p.id===a.id)?.action==='idle')break}assert.equal(list.find(p=>p.id===a.id).x,.5);
 await post('leave',a);for(let i=0;i<10;i++){list=await nextPlayers();if(list.length===1)break}assert.equal(list.length,1);abort.abort();await post('leave',b);
 }finally{child.kill()}
});
