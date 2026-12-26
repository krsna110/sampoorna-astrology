(()=>{
'use strict';
const $=sel=>document.querySelector(sel), all=sel=>[...document.querySelectorAll(sel)];
const config=JSON.parse($('#offer-data').textContent);
const page=document.body.dataset.page;
const production=location.hostname===config.analyticsHost && location.protocol==='https:';
const query=new URLSearchParams(location.search);
if(page==='thankyou'&&location.protocol!=='file:'&&location.search)history.replaceState(null,'',location.pathname);
function track(event,props={},eventID){
 (window.dataLayer??=[]).push({event,page,...props,...(eventID?{event_id:eventID}:{})});
 if(typeof window.fbq==='function'){
  const method=['ViewContent','InitiateCheckout','Purchase'].includes(event)?'track':'trackCustom';
  if(eventID) window.fbq(method,event,props,{eventID});
  else window.fbq(method,event,props);
 }
}
if(page==='index'){
 window.addEventListener('load',()=>{
  track('ViewContent',{content_name:'BNN Masterclass',content_type:'product',content_ids:['bnn-masterclass'],value:config.price,currency:'INR'});
 },{once:true});
}
if(page==='index' && production)fetch('api/visit',{method:'POST',keepalive:true}).catch(()=>{});
const {stamp:start,hosted}=scheduleFor(config);
const scheduled=()=>scheduleFor(config).future;
const open=()=>scheduleFor(config).live;
const fmt=stamp=>new Intl.DateTimeFormat('en-IN',{dateStyle:'long',timeZone:'Asia/Kolkata'}).format(stamp);
const shortFmt=stamp=>new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',timeZone:'Asia/Kolkata'}).format(stamp);
const buttons=all('[data-action]');
function refresh(){
 const active=open(), date=scheduled()?fmt(start):'Agli date jald announce hogi', short=scheduled()?shortFmt(start):'';
 all('[data-assurance]').forEach(n=>n.textContent=active?'Secure payment · Joining details on WhatsApp':'Updates lene ke liye payment nahi chahiye');
 all('[data-date]').forEach(n=>n.textContent=date);
 all('[data-info]').forEach(n=>n.textContent=date+(active?' · Pay via Razorpay':' · Updates free hain'));
 $('[data-update]').textContent=(scheduled()?date+' ke liye registration band hai.':'Agli date abhi confirm nahi hui hai.')+' Updates ke liye Sampoorna ki WhatsApp community join karein ya humein email karein.';
 for(const b of buttons){
  b.href=active&&hosted?config.paymentURL:'#contact';
  const showDate=short && (b.dataset.action==='hero'||b.dataset.action==='offer');
  b.querySelector('span').textContent=active?('Reserve My Seat – ₹'+config.price+(showDate?' · '+short:'')):(b.matches('.compact')?'Get batch updates':'Get next batch updates');
  b.firstElementChild.style.display=active?'none':'';
 }
 if(!active)$('#booking').close();
}
const cd=$('[data-countdown]');
if(cd){
 const pad=n=>String(n).padStart(2,'0');
 const tick=()=>{
  const diff=scheduled()?start-Date.now():0;
  cd.hidden=diff<=0;
  if(diff<=0)return;
  const s=Math.floor(diff/1000);
  cd.querySelector('[data-cd="d"]').textContent=pad(Math.floor(s/86400));
  cd.querySelector('[data-cd="h"]').textContent=pad(Math.floor((s%86400)/3600));
  cd.querySelector('[data-cd="m"]').textContent=pad(Math.floor((s%3600)/60));
  cd.querySelector('[data-cd="s"]').textContent=pad(s%60);
 };
 tick();setInterval(tick,1000);
}
refresh();window.addEventListener('pageshow',refresh);setInterval(refresh,30000);
const menu=$('#menu'),nav=$('nav');
function showNav(on){nav.classList.toggle('open',on);menu.setAttribute('aria-expanded',String(on))}
menu.onclick=()=>{
 showNav(!nav.matches('.open'));
 if(nav.matches('.open'))nav.querySelector('a').focus();
};
document.addEventListener('focusin',e=>{
 if(!menu.contains(e.target)&&!nav.contains(e.target))showNav(false);
});
document.addEventListener('click',e=>{if(!menu.contains(e.target))showNav(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.matches('.open')){showNav(false);menu.focus()}});
let position;
buttons.forEach(b=>b.onclick=e=>{
 refresh();position=b.dataset.action;
 const active=open();
 track('CTA_Click',{position,intent:active?'book':'updates'});
 if(active&&hosted){
  // Use native navigation even on static hosting. No tracking request blocks payment.
  track('InitiateCheckout',{content_name:'BNN Masterclass',content_type:'product',content_ids:['bnn-masterclass'],value:config.price,currency:'INR',position});
  if(production)fetch('api/checkout',{method:'POST',keepalive:true,
   headers:{'Content-Type':'application/json'},body:JSON.stringify({price:config.price,start})
  }).catch(()=>{});
  return;
 }
 e.preventDefault();
 $(active?'#booking':'#updates').showModal();
});
all('dialog').forEach(d=>d.addEventListener('click',e=>{
 if(e.target!==d)return;
 const r=d.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
}));
$('#community').onclick=()=>track('WhatsAppClick',{position,intent:'updates'});
$('#updates .subaction').onclick=()=>track('EmailClick',{position});
const pay=$('#pay'), payLabel=pay.innerHTML;
const feedback=document.createElement('p');
feedback.setAttribute('role','status');pay.after(feedback);
let redirecting=false;
function resetPayment(){redirecting=false;pay.innerHTML=payLabel;pay.removeAttribute('aria-disabled');feedback.textContent=''}
window.addEventListener('pageshow',resetPayment);
pay.onclick=async e=>{
 e.preventDefault();
 if(redirecting)return;
 if(!open()){refresh();$('#updates').showModal();return}
 redirecting=true;pay.setAttribute('aria-disabled','true');pay.textContent='Opening Razorpay…';
 try{
  const response=await fetch('api/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({price:config.price,start}),signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw Error();
  const checkout=await response.json();
  if(checkout.url!==config.paymentURL||!open()||checkout.price!==config.price)throw Error();
  if(!$('#booking').open){resetPayment();return}
  track('InitiateCheckout',{value:checkout.price,currency:'INR',position});
  location.assign(checkout.url);
 }catch{
  resetPayment();feedback.textContent='Checkout abhi nahi khul raha hai. Page reload karein ya support se contact karein.';
 }
};
all('video').forEach(v=>v.addEventListener('play',()=>track('VideoPlay',{section:v.closest('section')?.id||'reviews'}),{once:true}));
const marquee=$('[data-video-marquee]');
if(marquee){
 const pauseMarquee=()=>marquee.classList.add('is-paused');
 marquee.addEventListener('pointerdown',pauseMarquee,{passive:true});
 marquee.addEventListener('touchstart',pauseMarquee,{passive:true});
 all('[data-video-card]').forEach(card=>{
  const video=card.querySelector('video');
  const activate=()=>{
   pauseMarquee();
   all('[data-video-card] video').forEach(other=>{if(other!==video && !other.paused)other.pause()});
   if(!video.getAttribute('src') && video.dataset.src){
    video.src=video.dataset.src;
    video.controls=true;
    card.classList.add('is-loaded');
    video.play().catch(()=>{});
   }
  };
  card.addEventListener('click',activate);
 });
}
all('.steps details').forEach((d,index)=>d.addEventListener('toggle',()=>{
 if(!d.open)return;
 $('.chartbox').dataset.step=index+1;
 $('#caption').textContent=['Surya aur Budh ek hi khane mein hain','Surya · Leadership   /   Budh · Baatcheet','Dono grahon ko saath padhkar sawaal banayein'][index];
 if(index)track('PreviewStep',{step:index+1});
}));
const practice=$('.practice');
if(practice){
 practice.hidden=false;
 const choices=all('.practice button');
 choices.forEach((choice,index)=>choice.onclick=()=>{
  choices.forEach(b=>b.setAttribute('aria-pressed',String(b===choice)));
  practice.querySelector('output').textContent=index===1
   ?'Bilkul sahi! Budh ko soch aur baatcheet se joda jaata hai.'
   :'Surya ko leadership se joda jaata hai. Step 2 dekhiye aur phir try karein.';
  track('PracticeAnswer',{correct:index===1});
 });
}
if($('#sticky')){
 const sticky=$('#sticky');
 const avoid=[$('.practice'),$('[data-action="curriculum"]'),$('[data-action="offer"]'),$('.end'),$('footer')];
 const update=()=>{
  sticky.hidden=!!$('dialog[open]')||innerWidth>730||$('.hero-buy').getBoundingClientRect().bottom>0||avoid.some(el=>{
   const r=el.getBoundingClientRect();return r.top<innerHeight && r.bottom>0;
  });
 };
 all('dialog,details').forEach(el=>el.addEventListener('toggle',update));
 window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);update();
}
if(page!=='thankyou')return;
const form=$('#verify'), msg=$('#message');
// Never use the return URL as evidence of payment.
const id=query.get('razorpay_payment_id')||query.get('payment_id');
if(/^pay_[A-Za-z0-9]{6,64}$/.test(id))form.elements.id.value=id;
if(query.get('status')==='cancelled'){
 msg.textContent='Checkout band ho gaya. Agar payment deduct hui hai toh pehle status check karein.';
 $('#retry').hidden=!open();
}
form.hidden=false;
if(query.get('status')!=='cancelled')msg.textContent='Razorpay receipt ka payment ID aur checkout par diya hua email daalein.';
function calendar(start,minutes){
 const stamp=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z');
 const ical=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Sampoorna//BNN//EN','BEGIN:VEVENT','UID:BNN-'+start+'@sampoorna.theadslancer.com','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(start),'DTEND:'+stamp(start+minutes*60000),'SUMMARY:Live BNN Masterclass with Dr. Anchal Rana','DESCRIPTION:Check WhatsApp for your joining details.','BEGIN:VALARM','TRIGGER:-PT15M','ACTION:DISPLAY','DESCRIPTION:BNN masterclass starts in 15 minutes','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
 return URL.createObjectURL(new Blob([ical],{type:'text/calendar;charset=utf-8'}));
}
if(location.protocol==='file:'||!config.date||hosted){
 form.hidden=true;
 if(hosted && query.get('status')!=='cancelled'){
  $('#result').textContent='Aapki seat confirm hai!';
  msg.textContent='Payment successful! Class link, eBook aur saare updates ke liye abhi WhatsApp community join karein.';
  $('#confirmed').hidden=false;
  $('#when').textContent=scheduled()?fmt(start)+' · 12:00 PM IST':'Agli class ki date aur joining details WhatsApp par share ki jaayengi';
  if(scheduled())$('#calendar').href=calendar(start,config.minutes);
  else $('#calendar').hidden=true;
  $('#join').onclick=()=>track('WhatsAppClick',{intent:'paid'});
  try{
   const key='sampoorna_purchase_'+(config.date||'hosted');
   if(!sessionStorage.getItem(key)){sessionStorage.setItem(key,'1');track('Purchase',{content_name:'BNN Masterclass',content_type:'product',content_ids:['bnn-masterclass'],value:config.price,currency:'INR'});}
  }catch{track('Purchase',{content_name:'BNN Masterclass',content_type:'product',content_ids:['bnn-masterclass'],value:config.price,currency:'INR'});}
 }else{
  msg.textContent=(query.get('status')==='cancelled'?'Checkout band ho gaya. ':'')+'Agar paise kat gaye hain toh dobara payment na karein. Apni Razorpay receipt ID ke saath Sampoorna team se contact karein.';
 }
}
form.onsubmit=async e=>{
 e.preventDefault();form.querySelector('button').disabled=true;
 msg.textContent='Payment status check ho raha hai…';$('#retry').hidden=true;
 try{
  const resp=await fetch('api/receipt',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form))),signal:AbortSignal.timeout(10000)});
  if(!resp.ok)throw Error();
  const r=await resp.json();
  if(r.status==='captured'){
   form.reset();form.hidden=true;$('#confirmed').hidden=false;
   $('#result').textContent='Aapki seat confirm hai!';
   msg.textContent='₹'+r.price+' ka payment mil gaya. Class link aur updates ke liye WhatsApp community join karein.';
   $('#when').textContent=new Intl.DateTimeFormat('en-IN',{dateStyle:'long',timeStyle:'short',timeZone:'Asia/Kolkata'}).format(r.start)+' IST';
   $('#join').href=r.join;$('#join').onclick=()=>track('WhatsAppClick',{intent:'paid'});
   $('#calendar').href=calendar(r.start,r.minutes);$('#result').focus();
   if(r.first&&r.eventID)track('Purchase',{value:r.price,currency:'INR'},r.eventID);
  }else if(r.status==='failed'){
   msg.textContent='Payment successful nahi hui. Agar paise nahi kate hain toh dobara try karein.';$('#retry').hidden=!open();
  }else msg.textContent='Abhi payment verify nahi hui. ID aur email check karke thodi der baad phir try karein. Dobara payment na karein.';
 }catch{msg.textContent='Verification abhi available nahi hai. Dobara payment na karein. Apni receipt ke saath support se contact karein.'}
 finally{form.querySelector('button').disabled=false}
};
})();
