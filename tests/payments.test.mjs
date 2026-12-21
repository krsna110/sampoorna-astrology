import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {ledger} from '../payments.mjs';
import '../schedule.js';
const setup={date:'2030-05-12',time:'12:00',price:49,minutes:90};
const env={BATCH_TAG:'test',RAZORPAY_WEBHOOK_SECRET:'fake-test-secret',RECEIPT_KEY:'fake-test-key',CLASS_INVITE:'https://chat.whatsapp.com/TestOnly'};
const who={id:'pay_TestExample1',email:'buyer@example.test'};
test('open only when configured and before noon in India',()=>{
 const offer={...setup,registrationOpen:true,replayDetails:'Test',refundPolicy:'Test',guidanceDetails:'Test',certificateDetails:'Test',paymentURL:'https://rzp.io/rzp/test'};
 const noon=Date.parse('2030-05-12T06:30:00Z');
 assert.equal(scheduleFor(offer,noon-1).live,true);
 assert.equal(scheduleFor(offer,noon).live,false);
 assert.equal(scheduleFor(offer,noon+1).live,false);
 for(const mod of [{registrationOpen:false},{date:null},{date:'2031-02-31'},{refundPolicy:''},{paymentURL:'https://example.com'}]){
   assert.equal(scheduleFor({...offer,...mod},noon-1).live,false);
 }
});
function post(store,change={},bad=false){
 const p={...who,status:'captured',currency:'INR',amount:4900,notes:{batch:'test'},created_at:1800000000,...change};
 const raw=Buffer.from(JSON.stringify({event:'payment.'+p.status,payload:{payment:{entity:p}}}));
 const sig=createHmac('sha256',env.RAZORPAY_WEBHOOK_SECRET).update(raw).digest('hex');
 return store.webhook(raw,bad?'0'.repeat(64):sig);
}
function suite(name,fn){test(name,()=>{const s=ledger(setup,env);try{fn(s)}finally{s.close()}})}
suite('valid capture gives the matching buyer the correct class and IST time',s=>{
 assert.equal(post(s),204);
 assert.equal(s.verify({...who,email:'other@example.test'}).status,'unknown');
 const r=s.verify(who);assert.equal(r.status,'captured');assert.equal(r.join,env.CLASS_INVITE);
 assert.equal(new Date(r.start).toISOString(),'2030-05-12T06:30:00.000Z');
 assert.equal(r.first,true);assert.equal(r.price,49);assert.match(r.eventID,/^[a-f0-9]{64}$/);const repeat=s.verify(who);assert.equal(repeat.first,false);assert.equal(repeat.eventID,r.eventID);
});
suite('failed or interrupted checkout never unlocks an invite',s=>{
 assert.equal(s.verify(who).status,'unknown');
 post(s,{status:'failed'});assert.deepEqual(s.verify(who),{status:'failed'});assert.deepEqual(s.report(),[]);
 post(s);assert.equal(s.verify(who).status,'captured');
});
suite('ignore duplicate capture and late failure',s=>{
 s.visit();s.visit();
 post(s);post(s);post(s,{status:'failed'});assert.equal(s.report()[0].purchases,1);assert.equal(s.verify(who).status,'captured');
 assert.equal(s.report()[0].conversion,'50.00%');
 assert.equal(s.record(who.id,'WhatsAppJoin'),1);assert.equal(s.record(who.id,'WhatsAppJoin'),0);
 assert.equal(s.record(who.id,'WebinarAttendance'),1);assert.equal(s.report()[0].attended,1);
});
suite('reject bad signatures, other campaigns, authorization and incorrect totals',s=>{
 assert.equal(post(s,{},true),401);assert.equal(s.webhook(Buffer.from('{}')),401);
 for(const change of [{notes:{}},{amount:2100},{amount:5100},{currency:'USD'},{status:'authorized'},{created_at:2000000000}])post(s,change);
 assert.deepEqual(s.report(),[]);assert.equal(s.verify(who).status,'unknown');
});
test('no secret or no date fails closed',()=>{
 for(const s of [ledger(setup,{}),ledger({...setup,date:null},env)]){
  assert.equal(s.ready,false);assert.equal(post(s),503);assert.equal(s.verify(who).status,'unknown');s.close();
 }
});
test('site pages have the same offer and no legacy values or placeholders',()=>{
 const cfg=JSON.parse(readFileSync(new URL('../offer.json',import.meta.url)));
 for(const page of ['index','privacy-policy','about','thankyou']){
  const html=readFileSync(new URL('../'+page+'.html',import.meta.url),'utf8');
  assert.doesNotMatch(html,/₹21|₹51|WHATSAPP_LINK|18 seats|86% full|7:00 PM|90% students/);
  assert.deepEqual(JSON.parse(html.match(/id="offer-data">([^<]+)/)[1]),cfg);
 }
});
test('hosted checkout links work on all pages without scripts, dates or API credentials',()=>{
 const cfg=JSON.parse(readFileSync(new URL('../offer.json',import.meta.url)));
 if(cfg.checkoutMode!=='hosted'||!scheduleFor(cfg).live)return;
 assert.equal(cfg.price,49);
 assert.equal(cfg.paymentURL,'https://rzp.io/rzp/srzIOft');
 const expected={index:['header','hero','curriculum','offer','closing','sticky'],about:['header','about'],'privacy-policy':['header'],thankyou:['header','retry']};
 for(const [page,positions] of Object.entries(expected)){
  const html=readFileSync(new URL('../'+page+'.html',import.meta.url),'utf8');
  const links=[...html.matchAll(/<a [^>]*href="([^"]+)" data-action="([^"]+)">[\s\S]*?<\/a>/g)];
  assert.deepEqual(links.map(m=>m[2]),positions);
  for(const [tag,url] of links){
   assert.equal(url,cfg.paymentURL);
   assert.match(tag,/Reserve My Seat – ₹49/);
  }
 }
});
test('hosted checkout counts handoffs separately and still respects closure and expiry',()=>{
 const c={...setup,date:null,checkoutMode:'hosted',registrationOpen:true,paymentURL:'https://rzp.io/rzp/test'};
 const s=ledger(c,{});
 assert.equal(s.checkout({price:49,start:null}).url,c.paymentURL);
 assert.equal(s.report()[0].checkouts,1);
 assert.equal(s.report()[0].purchases,0);
 assert.equal(s.verify(who).status,'unknown');
 assert.equal(s.checkout({price:21,start:null}),null);
 s.close();
 for(const change of [{date:'2020-01-01'},{date:'2031-02-31'},{registrationOpen:false},{paymentURL:'https://example.org'}]){
  assert.equal(scheduleFor({...c,...change}).live,false);
 }
});
test('all 13 sections, CTA positions, public fee and learning terms',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const expected=['class="hero"','id="problem"','id="approach"','id="demo"','id="syllabus"','id="agenda"','id="audience"','id="mentor"','class="reviews"','id="kit"','id="offer"','id="faq"','class="end center"'];
 let pos=-1;
 for(const tag of expected){const next=html.indexOf(tag);assert.ok(next>pos,tag);pos=next}
 for(const cta of ['hero','curriculum','offer','closing','sticky'])assert.ok(html.includes('data-action="'+cta+'"'));
 assert.ok(html.includes('₹49'));assert.ok(html.match(/name="faq"/g).length>=12);
});
test('server enforces price and expiry, then reports the complete funnel',()=>{
 const c={...setup,registrationOpen:true,replayDetails:'Test',refundPolicy:'Test',guidanceDetails:'Test',certificateDetails:'Test',paymentURL:'https://rzp.io/rzp/test'};
 const s=ledger(c,env);const start=Date.parse('2030-05-12T06:30:00Z');
 assert.equal(s.checkout({price:21,start},true,start-1),null);
 assert.equal(s.checkout({price:49,start},true,start),null);
 assert.equal(s.checkout({price:49,start:start+1},true,start-1),null);
 s.visit();s.visit();s.spend(300);
 assert.equal(s.checkout({price:49,start},true,start-1).price,49);
 s.checkout({price:49,start},false,start-1);post(s);post(s);
 s.record(who.id,'WhatsAppJoin');s.record(who.id,'WebinarAttendance');s.record(who.id,'BackendSale');s.record(who.id,'BackendSale');
 const row=s.report()[0];assert.equal(row.viewToCheckout,'50.00%');assert.equal(row.checkoutToPaid,'100.00%');
 assert.equal(row.costPerRegistration,'300.00');assert.equal(row.costPerAttendee,'300.00');assert.equal(row.sales,1);
 s.close();
});
