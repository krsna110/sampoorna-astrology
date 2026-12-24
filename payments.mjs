import {createHash,createHmac,timingSafeEqual} from 'node:crypto';
import './schedule.js';
import {DatabaseSync} from 'node:sqlite';

// Store pseudonymous lookup keys only. No webhook payload or email is persisted.
export function ledger(config,env,dbPath=':memory:'){
 const db=new DatabaseSync(dbPath);
 db.exec('CREATE TABLE IF NOT EXISTS views(batch TEXT PRIMARY KEY, visitors INTEGER NOT NULL)');
 db.exec(`CREATE TABLE IF NOT EXISTS payments(
 payment TEXT PRIMARY KEY, buyer TEXT NOT NULL, state TEXT NOT NULL,
 start INTEGER NOT NULL, price INTEGER NOT NULL, minutes INTEGER NOT NULL,
 claimed INTEGER DEFAULT 0, joined INTEGER DEFAULT 0, attended INTEGER DEFAULT 0)`);
 db.exec(`CREATE TABLE IF NOT EXISTS activity(batch TEXT PRIMARY KEY,checkouts INTEGER DEFAULT 0,spend REAL);
 CREATE TABLE IF NOT EXISTS downstream(payment TEXT PRIMARY KEY)`);
 const {RAZORPAY_WEBHOOK_SECRET:secret,RECEIPT_KEY:key,BATCH_TAG:tag,CLASS_INVITE:invite}=env;
 const start=Date.parse(config.date+'T'+config.time+':00+05:30');
 const ready=Boolean(secret && key && tag && Number.isFinite(start) && /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9_-]+$/.test(invite));
 const hash=s=>createHmac('sha256',key).update(s).digest('hex');
 const lookup=email=>hash('email:'+email.trim().toLowerCase());
 const pid=id=>hash('payment:'+id);
 function webhook(raw,sig=''){
  if(!ready)return 503;
  const expected=createHmac('sha256',secret).update(raw).digest();
  if(!/^[a-f0-9]{64}$/i.test(sig)||!timingSafeEqual(expected,Buffer.from(sig,'hex')))return 401;
  let body;
  try{body=JSON.parse(raw)}catch{return 400}
  const p=body?.payload?.payment?.entity;
  // Bind each transaction to this class, not merely to the fee.
  if(!p || p.notes?.[env.BATCH_FIELD||'batch']!==tag || p.currency!=='INR'||p.amount!==config.price*100)return 204;
  if(!/^pay_[a-z0-9]{6,64}$/i.test(p.id)||typeof p.email!=='string'||!p.email.includes('@'))return 400;
  if(!['payment.captured','payment.failed'].includes(body.event)||body.event!=='payment.'+p.status)return 204;
  if(!Number.isSafeInteger(p.created_at)||p.created_at*1000>=start)return 204;
  const r=db.prepare(`INSERT INTO payments(payment,buyer,state,start,price,minutes) VALUES(?,?,?,?,?,?)
   ON CONFLICT(payment) DO UPDATE SET state=excluded.state,buyer=excluded.buyer
   WHERE payments.state='failed' AND excluded.state='captured'`)
    .run(pid(p.id),lookup(p.email),p.status,start,config.price,config.minutes);
  if(r.changes&&p.status==='captured'){
   console.log(JSON.stringify({event:'Purchase',batch:config.date,value:config.price,currency:'INR'}));
   if(env.META_CAPI_TOKEN&&config.pixel){
    const em=createHash('sha256').update(p.email.trim().toLowerCase()).digest('hex');
    fetch(`https://graph.facebook.com/v21.0/${encodeURIComponent(config.pixel)}/events?access_token=${encodeURIComponent(env.META_CAPI_TOKEN)}`,{
     method:'POST',headers:{'Content-Type':'application/json'},
     body:JSON.stringify({data:[{event_name:'Purchase',event_time:p.created_at,event_id:hash('event:'+p.id),action_source:'website',user_data:{em:[em]},custom_data:{currency:'INR',value:config.price}}]})
    }).catch(()=>{});
   }
  }
  return 204;
 }
 function verify({id,email}){
  if(!ready||typeof id!=='string'||typeof email!=='string'||!/^pay_[a-z0-9]{6,64}$/i.test(id)||email.length>254)return {status:'unknown'};
  const row=db.prepare('SELECT * FROM payments WHERE payment=? AND buyer=? AND start=? AND price=?').get(pid(id),lookup(email),start,config.price);
  if(!row||row.state!=='captured')return {status:row?.state||'unknown'};
  const first=!!db.prepare('UPDATE payments SET claimed=1 WHERE payment=? AND claimed=0').run(row.payment).changes;
  return {status:row.state,price:row.price,start,minutes:row.minutes,join:invite,first,eventID:hash("event:"+id)};
 }
 function record(id,event){
  if(event==='BackendSale')return db.prepare("INSERT OR IGNORE INTO downstream(payment) SELECT payment FROM payments WHERE payment=? AND state='captured'").run(pid(id)).changes;
  const column={WhatsAppJoin:'joined',WebinarAttendance:'attended'}[event];
  if(!['joined','attended'].includes(column))throw Error('Unknown event');
  return db.prepare(`UPDATE payments SET ${column}=1 WHERE payment=? AND state='captured' AND ${column}=0`).run(pid(id)).changes;
 }
 function visit(){db.prepare('INSERT INTO views(batch,visitors) VALUES(?,1) ON CONFLICT(batch) DO UPDATE SET visitors=visitors+1').run(String(config.date||'pending'))}
 function checkout({price,start:requested}={},count=true,now=Date.now()){
  const {live,hosted}=scheduleFor(config,now);
  if(!live||(!hosted&&!ready)||price!==config.price||requested!==(config.date?start:null))return null;
  if(count)db.prepare('INSERT INTO activity(batch,checkouts) VALUES(?,1) ON CONFLICT(batch) DO UPDATE SET checkouts=checkouts+1').run(config.date||'pending');
  return {url:config.paymentURL,price:config.price};
 }
 function spend(amount){
  if(!config.date||!Number.isFinite(amount)||amount<0)throw Error("Set a batch and a valid spend in INR");
  db.prepare('INSERT INTO activity(batch,spend) VALUES(?,?) ON CONFLICT(batch) DO UPDATE SET spend=excluded.spend').run(config.date,amount);
 }
 function report(){
  const rows=db.prepare("SELECT start,count(*) AS purchases,sum(claimed) AS verified_returns,sum(joined) AS joined,sum(attended) AS attended,sum(payment IN (SELECT payment FROM downstream)) AS sales FROM payments WHERE state='captured' GROUP BY start").all();
  const visits=db.prepare("SELECT * FROM views").all();
  const result=new Map(visits.map(v=>[v.batch,{...v,purchases:0}]));
  for(const r of rows){
   const batch=new Date(r.start+19800000).toISOString().slice(0,10);
   result.set(batch,{batch,...result.get(batch),...r});
  }
  for(const extra of db.prepare('SELECT * FROM activity').all()){
   result.set(extra.batch,{purchases:0,...result.get(extra.batch),...extra});
  }
  const pct=(part,total)=>total?(100*(part||0)/total).toFixed(2)+'%':'n/a';
  const cost=(amount,n)=>n&&amount!=null?(amount/n).toFixed(2):'n/a';
  return [...result.values()].map(r=>({
   batch:r.batch,visitors:r.visitors||0,checkouts:r.checkouts||0,purchases:r.purchases,
   verified_returns:r.verified_returns||0,joined:r.joined||0,attended:r.attended||0,sales:r.sales||0,
   conversion:pct(r.purchases,r.visitors),viewToCheckout:pct(r.checkouts,r.visitors),
   checkoutToPaid:pct(r.purchases,r.checkouts),joinRate:pct(r.joined,r.purchases),
   attendance:pct(r.attended,r.purchases),paidToSale:pct(r.sales,r.purchases),
   costPerRegistration:cost(r.spend,r.purchases),costPerAttendee:cost(r.spend,r.attended)
  }));
 }
 return {ready,checkout,spend,webhook,verify,visit,report,record,close:()=>db.close()};
}
