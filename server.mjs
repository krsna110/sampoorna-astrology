import {createServer} from 'node:http';
import {readFileSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {ledger} from './payments.mjs';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const config=JSON.parse(readFileSync('offer.json','utf8'));
const store=ledger(config,process.env,process.env.DB_PATH||'registrations.sqlite');
const [command,event]=process.argv.slice(2);
if(command==='report'){
 console.table(store.report());store.close();
}else if(command==='spend'){
 store.spend(Number(event));store.close();
}else if(command==='record'){
 const ids=readFileSync(0,'utf8').split(/\s+/).filter(Boolean);
 console.log('Recorded',ids.reduce((n,id)=>n+store.record(id,event),0));store.close();
}else{
 if(config.registrationOpen&&config.checkoutMode!=='hosted'&&!store.ready)throw Error('Set payment verification variables before opening registration.');
 const types={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',woff2:'font/woff2',webp:'image/webp',svg:'image/svg+xml',jpg:'image/jpeg',png:'image/png',txt:'text/plain',vtt:'text/vtt',mp4:'video/mp4'};
 const files=new Map();
 // Only these pages and client resources belong on the public HTTP surface.
 const pages=['index.html','about.html','privacy-policy.html','thankyou.html','styles.css','script.js','schedule.js'];
 const walk=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(dir+'/'+e.name):[dir+'/'+e.name]);
 for(const name of [...pages,...walk('assets')]){
  const type=types[name.split('.').pop().toLowerCase()];
  if(typeof type==='string')files.set('/'+name,{type,data:readFileSync(name)});
 }
 const visitors=new Map();
 setInterval(()=>visitors.clear(),60000).unref();
 const server=createServer(async(req,res)=>{
  const path=req.url.split('?')[0];
  const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))};
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('X-Frame-Options','DENY');
  if(req.method==='GET'||req.method==='HEAD'){
   let decoded=path;try{decoded=decodeURIComponent(path)}catch{}
   const file=files.get(decoded==='/'?'/index.html':decoded);
   if(!file)return send(404);
   const total=file.data.length, range=req.headers.range;
   if(range){
    const m=/bytes=(\d*)-(\d*)/.exec(range);
    if(m){
     const start=m[1]?Number(m[1]):0, end=m[2]?Math.min(Number(m[2]),total-1):total-1;
     if(start>=total||start>end){res.writeHead(416,{'Content-Range':'bytes */'+total});return res.end()}
     res.writeHead(206,{'Content-Type':file.type,'Content-Range':`bytes ${start}-${end}/${total}`,'Accept-Ranges':'bytes','Content-Length':end-start+1,'Cache-Control':'no-cache'});
     return res.end(req.method==='HEAD'?undefined:file.data.subarray(start,end+1));
    }
   }
   res.writeHead(200,{'Content-Type':file.type,'Accept-Ranges':'bytes','Cache-Control':'no-cache','Content-Length':total});
   return res.end(req.method==='HEAD'?undefined:file.data);
  }
  if(req.method==='POST' && path==='/api/visit'){
   if(req.headers['sec-fetch-site']!=='same-origin')return send(403);
   const cookie='sampoorna_batch='+(config.date||'pending');
   if(!(req.headers.cookie||'').split(/;\s*/).includes(cookie)){
    store.visit();res.setHeader('Set-Cookie',cookie+'; Path=/; SameSite=Lax; Max-Age=7776000; HttpOnly; Secure');
   }
   return send(204);
  }
  if(req.method!=='POST'||!['/api/razorpay','/api/receipt','/api/checkout'].includes(path))return send(404);
  if(!store.ready&&path!=='/api/checkout')return send(503);
  if(!req.headers['content-type']?.startsWith('application/json'))return send(415);
  if(path!=='/api/razorpay'){
   const ip=req.socket.remoteAddress;
   visitors.set(ip,(visitors.get(ip)||0)+1);
   if(visitors.get(ip)>60)return send(429);
  }
  try{
   const chunks=[];let bytes=0;
   for await(const c of req){bytes+=c.length;if(bytes>131072)return send(413);chunks.push(c)}
   const raw=Buffer.concat(chunks);
   if(path==='/api/razorpay')return send(store.webhook(raw,req.headers['x-razorpay-signature']));
   if(path==='/api/checkout'){
    if(req.headers['sec-fetch-site']!=='same-origin')return send(403);
    const token='sampoorna_checkout='+(config.date||'pending');
    const first=!(req.headers.cookie||'').split(/;\s*/).includes(token);
    const checkout=store.checkout(JSON.parse(raw),first);
    if(!checkout)return send(409);
    if(first)res.setHeader('Set-Cookie',token+'; Path=/; SameSite=Lax; Max-Age=7776000; HttpOnly; Secure');
    return send(200,checkout);
   }
   return send(200,store.verify(JSON.parse(raw)));
  }catch(err){return send(err instanceof SyntaxError?400:500)}
 });
 server.listen(Number(process.env.PORT||8795),process.env.HOST||'127.0.0.1',()=>console.log('Sampoorna preview on port',server.address().port));
}
