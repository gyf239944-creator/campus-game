import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
const root=path.resolve(fileURLToPath(new URL('./public/',import.meta.url)));
const players=new Map(), streams=new Map();
const port=Number(process.env.PORT||3000);
const pillars=[[-6,-4],[6,-4],[-6,4],[6,4]];
const safe=(x,z)=>Number.isFinite(x)&&Number.isFinite(z)&&Math.abs(x)<=18&&Math.abs(z)<=18&&!pillars.some(([a,b])=>Math.abs(x-a)<1.65&&Math.abs(z-b)<1.65);
const send=(res,event,data)=>res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
const broadcast=(event,data)=>{for(const res of streams.values())send(res,event,data)};
async function body(req){let s='';for await(const chunk of req){s+=chunk;if(s.length>4096)throw Error('请求过大')}return JSON.parse(s||'{}')}
const server=http.createServer(async(req,res)=>{try{
 const url=new URL(req.url,'http://local');
 if(req.method==='POST'&&url.pathname==='/api/join'){
  if(players.size>=80){res.writeHead(503);res.end('场景已满');return}
  const b=await body(req),name=String(b.name||'').trim().slice(0,16);
  if(!name){res.writeHead(400);res.end('请输入姓名');return}
  const id=randomUUID(),token=randomUUID();
  const p={id,name,gender:b.gender==='female'?'female':'male',x:Math.random()*4-2,z:Math.random()*3,y:0,rotation:0,action:'idle',seen:Date.now(),token};players.set(id,p);
  const {token:_,seen,...publicPlayer}=p;
  res.setHeader('Content-Type','application/json');res.end(JSON.stringify({id,token,player:publicPlayer}));broadcast('players',snapshot());return;
 }
 if(url.pathname==='/api/events'){
  const id=url.searchParams.get('id'),p=players.get(id);if(!p||p.token!==url.searchParams.get('token')){res.writeHead(401);res.end();return}
  res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache','Connection':'keep-alive','X-Accel-Buffering':'no'});
  streams.get(id)?.end();streams.set(id,res);p.seen=Date.now();send(res,'players',snapshot());
  req.on('close',()=>{if(streams.get(id)===res)streams.delete(id)});return;
 }
 if(req.method==='POST'&&url.pathname==='/api/reset'){
  const b=await body(req),p=players.get(b.id);if(!p||p.token!==b.token){res.writeHead(401);res.end();return}p.x=0;p.z=0;p.y=0;p.action='idle';p.seen=Date.now();res.setHeader('Content-Type','application/json');res.end(JSON.stringify({x:0,z:0,y:0}));return;
 }
 if(req.method==='POST'&&url.pathname==='/api/state'){
  const b=await body(req),p=players.get(b.id);if(!p||p.token!==b.token){res.writeHead(401);res.end();return}
  p.seen=Date.now();const elapsed=Math.min((p.seen-(p.moved||p.seen-150))/1000,1);
  if(safe(b.x,b.z)&&Math.hypot(b.x-p.x,b.z-p.z)<=7*elapsed+0.35){p.x=b.x;p.z=b.z;p.moved=p.seen}
  if(Number.isFinite(b.y))p.y=Math.max(0,Math.min(3,b.y));
  if(Number.isFinite(b.rotation))p.rotation=b.rotation%(Math.PI*2);
  if(['idle','walk','sit','jump','wave'].includes(b.action))p.action=b.action;
  res.writeHead(204);res.end();return;
 }
 if(req.method==='POST'&&url.pathname==='/api/leave'){
  const b=await body(req),p=players.get(b.id);if(p?.token===b.token){players.delete(b.id);streams.get(b.id)?.end();streams.delete(b.id);broadcast('players',snapshot())}res.writeHead(204);res.end();return;
 }
 if(url.pathname.startsWith('/api/')){res.writeHead(404);res.end();return}
 const target=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
 if(!target.startsWith(root+path.sep)){res.writeHead(403);res.end();return}
 const data=await readFile(target);const ext=path.extname(target);
 res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.jpg':'image/jpeg'})[ext]||'application/octet-stream');res.end(data);
 }catch(e){res.writeHead(e.code==='ENOENT'?404:400);res.end('请求失败')}});
function snapshot(){return [...players.values()].map(({token,seen,moved,...p})=>p)}
setInterval(()=>{const now=Date.now();for(const [id,p]of players)if(now-p.seen>15000&&!streams.has(id)){players.delete(id);streams.get(id)?.end();streams.delete(id)}broadcast('players',snapshot())},100);
server.listen(port,'0.0.0.0',()=>console.log(`校园四柱广场已启动：http://localhost:${port}\n同一局域网可使用本机 IP 和端口 ${port} 进入。`));