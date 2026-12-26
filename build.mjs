import {readFileSync,writeFileSync,existsSync,readdirSync} from 'node:fs';
import {icon as i,mark,wheel,constellation,chart} from './art.mjs';
import {fileURLToPath} from 'node:url';
import './schedule.js';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const cfg=JSON.parse(readFileSync('offer.json','utf8'));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const fee='₹'+cfg.price;
const hour=Number(cfg.time.slice(0,2));
const time=(hour%12||12)+cfg.time.slice(2)+(hour>=12?' PM':' AM')+' IST';
const duration=cfg.minutes+' min';
const brand=`<a class="brand" href="index.html" aria-label="Sampoorna Astrology home">${mark}<span>Sampoorna<small>Astrology</small></span></a>`;
const support=`<a href="mailto:${esc(cfg.supportEmail)}">${esc(cfg.supportEmail)}</a>`;
const displayDate=cfg.date?new Intl.DateTimeFormat('en-IN',{dateStyle:'long',timeZone:'Asia/Kolkata'}).format(new Date(cfg.date+'T'+cfg.time+':00+05:30')):'Agli date jald announce hogi';
const shortDate=cfg.date?new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',timeZone:'Asia/Kolkata'}).format(new Date(cfg.date+'T'+cfg.time+':00+05:30')):'';
const label=t=>`<div class="label">${i('star')}${t}</div>`;
const {live,hosted}=scheduleFor(cfg);
const direct=live && hosted;
function action(pos,compact=false){
 const href=direct?esc(cfg.paymentURL):'#contact';
 const text=direct?('Reserve My Seat – '+fee+(shortDate&&(pos==='hero'||pos==='offer')?' · '+shortDate:'')):(compact?'Get batch updates':'Get next batch updates');
 return `<a class="action ${compact?'compact':''}" href="${href}" data-action="${pos}">${i(direct?'lock':'chat')}<span>${text}</span>${i('arrow')}</a>`;
}
const menu=home=>`<header><div class="wrap head">${brand}<nav id="main-nav" aria-label="Main navigation">${[['demo','Class preview'],['syllabus','Curriculum'],['mentor','Mentor'],['faq','FAQs']].map(([hash,text])=>`<a href="${home?'':'index.html'}#${hash}">${text}</a>`).join('')}</nav>${action('header',true)}<a href="${home?'': 'index.html'}#demo" class="mobile-preview">Preview</a><button type="button" id="menu" aria-expanded="false" aria-label="Toggle navigation" aria-controls="main-nav">${i('menu')}${i('close')}</button></div></header>`;
const lessons=[
 ['BNN ke basics','BNN mein kundli padhne ki shuruaat kahaan se hoti hai?'],
 ['Grah kya dikhate hain?','Har grah kis baat se juda hai, yaani uska karakatwa kya hai?'],
 ['Grahon ka sambandh','Ek hi khane mein do grah hon toh unki yuti ko kaise samjhein?'],
 ['Poori kundli kaise padhein?','Baaki chart dekhne par ek combination ka matlab kaise badal sakta hai?'],
 ['Timing aur transit','Grahon ki badalti position ko timing ke sawaal se kaise jodein?'],
 ['Practical case study','Sample kundli par Dr. Anchal ki reading ko step by step follow karein.']
];
const approach=[
 ['Grah','Har grah ka ek alag matlab hota hai. Jaise Budh ko soch aur baatcheet se joda jaata hai.'],
 ['Sambandh','Budh ke saath kaunsa grah hai? BNN mein dono ke meanings ko saath padhte hain.'],
 ['Kundli','Ab baaki chart dekhiye. Ek combination se poori kahaani samajh nahi aati.'],
 ['Samay','Transit yaani grahon ki badalti position. Timing ke sawaal mein ise bhi dekha jaata hai.']
];
const stages=[
 ['Parichay','Dr. Anchal se miliye aur BNN ka tareeka samjhiye.'],
 ['Basic concepts','Grahon ke meanings aur unke combinations dekhiye.'],
 ['Live chart demo','Ek sample kundli ki reading ko saath follow kijiye.'],
 ['Live Q&A','Jo samajh na aaye, us par apna sawaal poochhiye.']
];
const audience=[
 ['Bilkul beginners','Agar aapne pehle kabhi kundli nahi padhi, toh yahin se shuru karein.'],
 ['Astrology learners','Agar grahon ke naam pata hain, par unhe saath padhne ki practice chahiye.'],
 ['Tarot aur occult practitioners','Agar aap apni practice ke saath astrology ka nazariya bhi samajhna chahte hain.'],
 ['Curious learners','Padhai, kaam ya ghar ke saath astrology explore karne ke liye ek live session.']
];
const replay=esc(cfg.replayDetails)||`Recording ki access duration ke liye ${support} par poochhein.`;
const guidance=esc(cfg.guidanceDetails)||`Personal guidance kaise milegi, yeh jaanne ke liye ${support} par likhein.`;
const certificate=esc(cfg.certificateDetails)||`Certificate ki sharton ke liye ${support} par contact karein.`;
const summary='Live kundli demo, Q&A, recording, BNN eBook, study material aur personal guidance. Completion ke baad certificate.';
const kit=[
 ['book','BNN eBook','Class ke baad concepts revise karne ke liye digital study material.',cfg.ebookPreview],
 ['rotate','Class recording','Live class miss ho gayi? Poori recording aapko phir bhi milegi.',cfg.replayPreview],
 ['lotus','Personal guidance','Har paid participant ke liye personal guidance included hai.',cfg.guidancePreview],
 ['award','Completion certificate','Class ki completion requirements poori karne par certificate milega.',cfg.certificatePreview]
];
const faq=[
 ['Kya beginners join kar sakte hain?','Haan. Astrology ka pehle se knowledge zaroori nahi hai. Hum grahon ke basic meanings se shuru karenge.'],
 ['Bhrigu Nandi Nadi (BNN) kya hai?','BNN jyotish ka ek tareeka hai jisme grahon ke meanings, unke aapas ke sambandh aur transits ko ek saath dekha jaata hai.'],
 ['Main kya seekhunga?', 'Aap grahon ke meanings, combinations aur transits ka introduction lenge. Phir sample chart par dekhenge ki inhe kaise joda jaata hai.'],
 ['Class live hogi ya recorded?', 'Class online aur live hogi. Aap Dr. Anchal se live Q&A mein sawaal pooch sakte hain. Recording bhi milegi.'],
 ['Class kab hai aur kitni der chalegi?',`<span data-date>Agli date jald announce hogi</span> · ${time}. Live session ${cfg.minutes} minutes ka hai.`],
 ['Class kis language mein hogi?', 'Simple Hinglish mein, yaani Hindi aur English ka mix.'],
 ['Kya kundli padhkar dikhayenge?', 'Haan, Dr. Anchal ek sample chart par grahon ka combination step by step samjhayengi.'],
 [`${fee} ki one-time fee mein kya milega?`,summary+' Yeh BNN ka introductory session hai. Ismein advanced practitioner training shaamil nahi hai.'],
 ['Agar live class miss ho gayi toh?', 'Sabhi paid participants ko recording, eBook, study material aur personal guidance milegi. '+replay],
 ['Study material kaise milega?', 'BNN eBook aur study material har paid participant ke liye included hain. Access ki jaankari WhatsApp par milegi.'],
 ['Personal guidance kaise milegi?',guidance],
 ['Certificate kab milega?','Class ki completion requirements poori karne par certificate milega. '+certificate],
 ['Joining link kaise milega?', hosted?`Razorpay par apna WhatsApp number dein. Payment ke baad joining instructions follow karein. Agar link na mile toh receipt ID ke saath ${support} par likhein.`:'Checkout par apna WhatsApp number dein. Payment verify hone ke baad confirmation page par WhatsApp community join karein. Class link aur updates wahin milenge.'],
 ['Cancellation aur refund ka kya process hai?',esc(cfg.refundPolicy)||`Payment se pehle cancellation aur refund ki shartein ${support} par confirm kar lein.`],
 ['Payment fail ho gayi ya link nahi mila?',`Agar paise kat gaye hain toh dobara payment na karein. <a href="thankyou.html">Payment status check karein</a>. Failed status ho aur paise na kate hon toh phir se try karein. Help ke liye ${support} par contact karein.`]
];
function asset(path,ext){
 if(!path)return '';
 if(!/^[a-zA-Z0-9_-]+\.[a-z0-9]+$/.test(path)||!ext.includes(path.split('.').pop())||!existsSync('assets/'+path))throw Error('Missing or invalid local media file '+path);
 return 'assets/'+path;
}
function clip(src,subtitle,poster,title){
 if(!src&&!subtitle)return '';
 if(!src||!subtitle)throw Error(title+' needs video and captions');
 return `<video aria-label="${esc(title)}" controls playsinline preload="none" poster="${asset(poster,['webp','jpg','png'])}" src="${asset(src,['mp4'])}"><track kind="captions" label="Hinglish" src="${asset(subtitle,['vtt'])}" srclang="hi" default></video>`;
}
function exampleCard([title,copy],n){
 const diagrams=[
 '<circle cx="48" cy="29" r="16"/><circle cx="48" cy="29" r="4" fill="currentColor"/><path d="M48 5v5m0 38v5M24 29h5m38 0h5"/>',
 '<circle cx="23" cy="39" r="11"/><circle cx="72" cy="17" r="13"/><path d="M33 34l27-12M13 15h5m-2.5-2.5v5M76 41h8m-4-4v8"/>',
 '<rect x="25" y="6" width="46" height="46" rx="2"/><path d="M25 6l46 46M71 6L25 52M48 6l23 23-23 23-23-23Z"/><circle cx="48" cy="18" r="3" fill="currentColor"/>',
 '<ellipse cx="47" cy="29" rx="38" ry="15" transform="rotate(-19 47 29)"/><circle cx="47" cy="29" r="10"/><circle cx="77" cy="11" r="5" fill="#fcf3df"/><path d="M11 14h8m-4-4v8M71 42h8m-4-4v8"/>'
 ];
 return `<article><svg viewBox="0 0 96 58" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">${diagrams[n]}</svg><h3>${title}</h3><p>${copy}</p></article>`;
}

const foot=`<footer id="contact"><div class="wrap"><div class="footer-top">${brand}<div><b>Contact Sampoorna</b>${support}</div><div><a href="about.html">About us</a><a href="privacy-policy.html">Privacy policy</a><a href="thankyou.html">Check payment status</a></div></div>
<div class="footer-bottom">© 2026 Sampoorna Astrology <span class="powered-by">Powered by <img class="partner-logo" src="assets/adslancer-logo.png" alt="TheAdsLancer" loading="lazy"></span> <span>For educational purposes. Predictions and income are not guaranteed.</span></div></div></footer>
<dialog id="updates" aria-labelledby="update-heading"><form method="dialog"><button aria-label="Close" class="close">${i('close')}</button></form>
${label('Batch updates')}<h2 id="update-heading">Agli class ki date</h2><p data-update>Agli date abhi confirm nahi hui hai. Updates ke liye Sampoorna ki WhatsApp community join karein ya humein email karein.</p>
<a id="community" class="action" href="${esc(cfg.whatsApp)}" target="_blank" rel="noopener noreferrer">${i('chat')}Open WhatsApp ${i('arrow')}</a>
<a class="subaction" href="mailto:${esc(cfg.supportEmail)}?subject=BNN%20next%20batch%20updates&body=Please%20send%20me%20the%20next%20BNN%20masterclass%20date.">${i('mail')} Request updates by email</a>
<small>Updates ke liye payment ki zaroorat nahi hai. WhatsApp group mein aapka number doosron ko dikh sakta hai.</small></dialog>
<dialog id="booking" aria-labelledby="booking-heading"><form method="dialog"><button aria-label="Close" class="close">${i('close')}</button></form>
${label('BNN Masterclass')}<h2 id="booking-heading">Apni seat book karein</h2><p><strong data-date></strong> · ${time} · ${duration} · Live Hinglish</p><p>${summary}</p><p>Razorpay par naam, email aur WhatsApp number bharein. Payment ke baad joining details WhatsApp par milengi.</p><p>${esc(cfg.refundPolicy)}</p><button type="button" class="action" id="pay">Pay ${fee} on Razorpay ${i('arrow')}</button></dialog>`;
const reviews=[
['Neha Sharma','Delhi','Mujhe pehle Bhrigu Nandi Nadi ka zyada knowledge nahi tha, lekin Anchal Ma’am ne itni simple language mein samjhaya ki sab kuch easily samajh aa gaya.'],
['Rahul Verma','Jaipur','Har concept ko examples ke saath explain kiya, isliye session interesting bhi tha aur samajhne mein bhi koi dikkat nahi hui.'],
['Aman Gupta','Lucknow','Anchal Ma’am ne har topic ko patiently explain kiya aur doubts bhi clear kiye.']];
const spark=`<span class="spark">${i('star')}</span>`;
const reviewVideos=existsSync('assets/videos')?readdirSync('assets/videos').filter(f=>/\.(mp4|webm)$/i.test(f)).sort():[];
const videoCard=(file,idx,hidden=false)=>{
 const thumb=file.replace(/\.(mp4|webm)$/i,'.webp');
 const poster=existsSync('assets/videos/thumbs/'+thumb)?` poster="assets/videos/thumbs/${encodeURIComponent(thumb)}"`:'';
 return `<div class="video-card" data-video-card${hidden?' aria-hidden="true"':''}><video preload="none" playsinline${poster} data-src="assets/videos/${encodeURIComponent(file)}"></video><button type="button" class="video-play"${hidden?' tabindex="-1"':''} aria-label="Play student review video ${idx+1}"><span class="play-ring"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v14l11-7-11-7Z"/></svg></span><small>Student Review ${idx+1} · Tap to watch</small></button></div>`;
};
const videoMarquee=reviewVideos.length?`<section class="video-reviews" id="video-reviews"><div class="wrap center">${label('Student video reviews')}<h2>Students ka <em>experience</em></h2><p>Sampoorna ki pehle ki classes se students ke video reviews</p></div><div class="video-marquee" data-video-marquee><div class="video-track">${reviewVideos.map((f,idx)=>videoCard(f,idx,false)).join('')}${reviewVideos.map((f,idx)=>videoCard(f,idx,true)).join('')}</div></div></section>`:'';
const home=`<main id="main">
<section class="hero">${constellation}<div class="wrap hero-grid">
<div class="intro"><div class="kicker"><span class="live"></span>Live online masterclass <b></b> Beginners ke liye</div>
<h1>Grahon ka rishta<br>samjhiye <em>BNN se<svg viewBox="0 0 256 15" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d="M1 13Q70 -7 199 5Q238 9 255 14Q116 1 5 15Z"/></svg></em></h1>
<p class="deck">Kundli mein do grah saath hon toh kya matlab hai? Dr. Anchal Rana ke saath live chart par <strong>Bhrigu Nandi Nadi (BNN)</strong> se combinations aur transits samjhiye.</p>
<div class="specs"><span>${i('clock')}${duration}</span><span>${i('calendar')}${cfg.date?`<span data-date>${displayDate}</span> · `:''}${time}</span><span>${i('language')}Hinglish</span></div></div>
<div class="portrait">${wheel}${spark}${spark}${spark}${spark}
<div class="frame"><img src="assets/anchal.webp" width="1023" height="942" fetchpriority="high" alt="Dr. Anchal Rana holding a Bhrigu Nandi Nadi book"><div class="byline"><small>${i('star')} BNN Mentor ${i('star')}</small><strong>Dr. Anchal Rana</strong></div></div>
<div class="seal"><small><span>One-time </span>fee</small><b>${fee}</b>${i('star')}</div></div>
<div class="hero-buy"><div class="hero-links">${action('hero')}<a class="sample-link" href="#demo">${i('screen')} Try a sample chart</a></div><div class="countdown" data-countdown hidden><span>Class starts in</span><div><b data-cd="d">00</b><small>d</small><b data-cd="h">00</b><small>h</small><b data-cd="m">00</b><small>m</small><b data-cd="s">00</b><small>s</small></div></div><div class="status"><span data-info>${displayDate} · ${direct?'Pay via Razorpay':'Updates free hain'}</span></div></div>
</div></section>
<div class="benefits"><div class="wrap">${[['screen','Live kundli demo'],['rotate','Full recording'],['book','BNN eBook'],['lotus','Personal guidance'],['award','Certificate']].map(([ic,t])=>`<div>${i(ic)}${t}</div>`).join('')}</div></div>
<section id="problem" class="wrap problem"><h2>Grahon ke naam yaad hain.<br><em>Kundli phir bhi mushkil lagti hai?</em></h2><p>Surya aur Budh ka matlab alag-alag samajh aata hai. Par dono ek hi khane mein hon toh kya dekhein? Aur timing ka sawaal aaye toh kahaan se shuru karein?</p></section>
<section class="wrap approach" id="approach">${label('The BNN approach')}<h2>BNN mein <em>alag kya hai?</em></h2><div class="concepts">${approach.map(exampleCard).join('')}</div></section>
<section class="space wrap demo" id="demo">
<div>${label('Interactive class preview')}<h2>Ek kundli, <em>do grah</em></h2><p>Upar ke khane mein Surya aur Budh ko dekhiye. Teen steps mein samjhiye ki inhe saath kaise padhte hain.</p>
<div class="steps">${[['Grah pehchaniye','Is sample kundli mein upar ke khane mein Surya aur Budh hain. Pehle dono ki position dekhiye.'],['Meanings samjhiye','Jyotish mein Surya ko pehchaan aur leadership se, aur Budh ko soch aur baatcheet se joda jaata hai.'],['Dono ko saath padhiye','Ab ek sawaal banaiye. Kya vyakti apni baat rakhne mein leadership dikhata hai? Is idea ko samajhne ke liye baaki kundli bhi dekhi jaati hai.']].map(([title,body],j)=>`<details name="example" ${j===0?'open':''}><summary><span>0${j+1}</span>${title}${i('down')}</summary><p>${body}</p></details>`).join('')}</div></div>
<div class="chartbox" data-step="1">${chart}<span aria-live="polite" id="caption">Surya aur Budh ek hi khane mein hain</span><small>Illustrative chart · Sirf samjhane ke liye</small></div>
<fieldset class="practice" hidden>
<legend>Ab aap bataiye</legend>
<p>Is example mein baatcheet ka sambandh kis grah se hai?</p>
<div><button type="button" aria-pressed="false">Surya</button><button type="button" aria-pressed="false">Budh</button></div>
<output aria-live="polite"></output></fieldset>
${clip(cfg.video,cfg.captions,cfg.videoPoster||'teaching.webp','BNN chart walkthrough')}
</section>
${videoMarquee}
<section class="tint" id="syllabus"><div class="wrap space center">${label('Curriculum')}<h2>${cfg.minutes} minutes mein <em>kya seekhenge?</em></h2>
<div class="lessons">${lessons.map(([h,p],j)=>`<article><span>0${j+1}</span><div><h3>${h}</h3><p>${p}</p></div></article>`).join('')}</div>${action('curriculum')}</div></section>
<section class="wrap space agenda" id="agenda"><div>${label('Class agenda')}<h2>Class mein <em>kya hoga?</em></h2></div>
<ol>${stages.map(([title,copy],j)=>`<li><span>0${j+1}</span><div><h3>${title}</h3><p>${copy}</p></div></li>`).join('')}</ol></section>
<section class="audience" id="audience"><div class="wrap">${label('Who can join')}<h2>Yeh class <em>kiske liye hai?</em></h2>
<div class="groups">${audience.map(([title,copy])=>`<article>${i('check')}<div><h3>${title}</h3><p>${copy}</p></div></article>`).join('')}</div></div></section>
<section class="wrap space mentor" id="mentor">${cfg.mentorVideo?clip(cfg.mentorVideo,cfg.mentorCaptions,cfg.mentorPoster||"teaching.webp","Dr. Anchal Rana ka parichay"):`<img loading="lazy" width="1086" height="1448" src="assets/teaching.webp" alt="Dr. Anchal Rana with a BNN teaching chart">`}<div>${label('Meet your mentor')}<h2>Dr. Anchal Rana</h2>
<p>Dr. Anchal Rana BNN teacher aur Sampoorna Astrology ki founder hain. Unki class mein aap ek kundli ko shuru se padhte hain. Woh har step par samjhati hain ki kaun se grah chune aur kyun.</p><a class="text-link" href="about.html">Dr. Anchal ke baare mein ${i('arrow')}</a></div></section>
<section class="reviews" id="reviews"><div class="space wrap center">${label('Sampoorna student reviews')}<h2>Students ka <em>experience</em></h2>
<p>Sampoorna ki pehle ki classes se students ke anubhav</p>
<div class="quotes">${reviews.map(([name,city,quote],idx)=>{
 const media=cfg.studentMedia?.[idx];
 return `<figure>${media?.video?clip(media.video,media.captions,media.poster,'Student feedback'):''}${media?.screenshot?`<img src="${asset(media.screenshot,['webp','jpg','png'])}" alt="Feedback from ${name}" loading="lazy">`:''}<span aria-hidden="true">“</span><blockquote>${quote}</blockquote><figcaption>${name} <small>${city}${media?.programme?' · '+esc(media.programme):''}</small></figcaption></figure>`
}).join('')}</div></div></section>
<section id="kit" class="wrap space resources"><div class="kit-heading">${label('Included with registration')}<h2>Aapki <em>learning kit</em></h2>
</div><img class="kit-art" src="assets/learning-kit.svg" width="470" height="360" loading="lazy" alt=""><div class="kit">${kit.map(([icon,title,copy,img])=>`<article>${img?`<img loading="lazy" alt="${title} preview" src="${asset(img,['webp','jpg','png'])}">`:i(icon)}<div><h3>${title}</h3><p>${copy}</p></div></article>`).join('')}</div></section>
<section id="offer" class="wrap booking-box"><div>${label('Live online masterclass')}<h2>Dr. Anchal ke saath<br><em>BNN seekhna shuru karein</em></h2><p>${summary}</p><p><b data-date>${displayDate}</b> · ${time} · ${duration} · Hinglish</p></div><div class="book-now"><strong>${fee}</strong>One-time registration fee<div>${action('offer')}</div><small data-assurance>${direct?'Secure payment · Joining details on WhatsApp':'Updates lene ke liye payment nahi chahiye'}</small></div></section>
<section class="tint" id="faq"><div class="wrap space questions"><div>${label('FAQs')}<h2>Aapke sawaal</h2><p>Aur kuch poochna hai?</p>${support}</div><div>${faq.map(([q,a])=>`<details name="faq"><summary>${q}${i('down')}</summary><p>${a}</p></details>`).join('')}</div></div></section>
<section class="end center">${constellation}<div class="wrap">${label('Bhrigu Nandi Nadi')}<h2>Dr. Anchal ke saath<br>BNN ko samjhiye</h2><p>Live kundli par grahon ke connections ko step by step samjhiye.</p><p>${time} · ${duration} · Live online · Hinglish · Recording included · ${fee}</p>${action('closing')}<div class="status" data-info>${displayDate} · ${direct?'Pay via Razorpay':'Updates free hain'}</div></div></section>
</main><div id="sticky" hidden><div class="sticky-meta"><b>${fee}</b>${shortDate?`<small data-sticky-date>${shortDate} · ${time}</small>`:''}</div>${action('sticky',true)}</div>`;
const about=`<main id="main" class="wrap space mentor"><img src="assets/teaching.webp" alt="Dr. Anchal Rana with a BNN chart" width="1086" height="1448"><div>${label('About Sampoorna Astrology')}<h1>Dr. Anchal Rana</h1><p>Sampoorna Astrology ki founder Dr. Anchal Rana ne dental surgery (BDS) ki padhai ki aur dental surgeon ke taur par kaam kiya. Aaj woh Bhrigu Nandi Nadi, Vedic astrology, AstroTarot aur numerology sikhati hain.</p><p>Unki live BNN class mein aap ek sample chart ko step by step padhte hain. Pehle grahon ke meanings, phir unke combinations aur aakhir mein aapke sawaal.</p><p>${duration} · ${time} · Hinglish · ${fee}</p><p data-date>Agli date jald announce hogi</p>${action('about')}</div></main>`;
const receipt=`<main id="main" class="wrap space receipt"><div class="receipt-card"><div class="receipt-badge" aria-hidden="true">${i('check')}</div>${label('Sampoorna · BNN')}<h1 id="result" tabindex="-1">Payment status</h1><p id="message" role="status">Payment verify karne ke liye apni receipt ke saath Sampoorna se contact karein.</p>
<form id="verify" method="post" action="api/receipt" hidden><label>Razorpay payment ID<input name="id" required pattern="pay_[A-Za-z0-9]{6,64}" placeholder="pay_…" maxlength="68" autocomplete="off"></label><label>Email<input type="email" name="email" required maxlength="254" autocomplete="email"></label><button class="action">Check payment ${i('arrow')}</button></form>
<div id="confirmed" hidden><div class="receipt-meta"><p id="when"></p><p>Live online · Hinglish · ${duration}</p></div><p class="receipt-summary">${summary}</p><ol class="receipt-steps"><li>WhatsApp community kholein aur <strong>Join</strong> par tap karein.</li><li>Class ka joining link, eBook aur saare updates wahin milenge.</li><li>Reminder ke liye session apne calendar mein save karein.</li></ol><a class="action btn-whatsapp" id="join" href="https://chat.whatsapp.com/HwK3M8d3DpIITAo0SxZ4Ie" target="_blank" rel="noopener noreferrer">${i('chat')}<span>Join WhatsApp community</span>${i('arrow')}</a><a class="subaction" id="calendar" download="Sampoorna-BNN.ics">${i('calendar')} Add to calendar</a></div>
<p id="retry" hidden>${action('retry')}</p><p class="receipt-help">Help ke liye ${support} par contact karein.</p><a class="text-link" href="index.html">Back to class ${i('arrow')}</a></div></main>`;
const pixelHead=cfg.pixel?`<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${esc(cfg.pixel)}');fbq('track','PageView');</script>`:'';
const pixelNoScript=cfg.pixel?`<noscript><img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=${esc(cfg.pixel)}&amp;ev=PageView&amp;noscript=1" alt=""></noscript>`:'';
for(const [file,title,body] of [['index','Grahon ka Rishta Samjhiye | Live BNN Masterclass · '+fee,home],['about','About Dr. Anchal Rana',about],['privacy-policy','Privacy Policy',`<main id="main" class="wrap space legal"><h1>Privacy Policy</h1>${readFileSync('privacy.inc','utf8')}</main>`],['thankyou','Payment status',receipt]]){
const html=`<!doctype html>
<html lang="${file==='privacy-policy'?'en':'hi-Latn'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#fffaf1"><meta name="referrer" content="no-referrer">
<title>${title} | Sampoorna Astrology</title>
${file==='index'?`<meta property="og:type" content="website"><meta property="og:description" content="Learn with Dr. Anchal Rana in a ${duration} live Hinglish class with a sample kundli, Q&amp;A and replay."><meta property="og:title" content="Live BNN Masterclass · ${fee} | Dr. Anchal Rana"><meta name="description" content="Dr. Anchal Rana ke saath ${duration} ki live Hinglish BNN class. Kundli demo, Q&amp;A, recording aur eBook included."><link rel="preload" as="image" href="assets/anchal.webp">`:''}
${file==='thankyou'?'<meta name="robots" content="noindex">':''}
<link rel="icon" href="assets/sun.svg"><link rel="stylesheet" href="styles.css">${pixelHead}</head>
<body data-page="${file}">${pixelNoScript}<a class="skip" href="#main">Skip to content</a>${menu(file==='index')}${body}${foot}
<script type="application/json" id="offer-data">${JSON.stringify(cfg).replaceAll('<','\\u003c')}</script><script src="schedule.js" defer></script><script src="script.js" defer></script></body></html>`;
writeFileSync(file+'.html',html+'\n');
}
writeFileSync('assets/sun.svg',mark);

const schedule=[cfg.date?displayDate:'[Confirmed batch date]',time,duration,'Live online','Hinglish'].join(' · ');
const campaign={
 status:live?'Check the date and provider settings before use':'Draft only. Registration is closed.',
 registrationLink:direct?cfg.paymentURL:null,
 amountPaise:cfg.price*100,currency:'INR',
 checkoutTitle:'BNN Masterclass with Dr. Anchal Rana – '+fee,
 checkoutDescription:schedule+'. '+summary+' Joining details WhatsApp par milengi.',
 ad:'Kundli mein do grah saath hon toh unhe kaise padhein? Dr. Anchal Rana ke saath ek sample chart par BNN samjhiye. '+schedule+'. One-time fee '+fee+'.',
 confirmation:'Aapki BNN Masterclass seat confirm hai. '+fee+' ka payment mil gaya. '+schedule+'. '+summary+' Class link ke liye apni private WhatsApp community join karein. [Verified invitation]',
 reminder:'Dr. Anchal Rana ke saath aapki BNN class ka reminder. '+schedule+'. '+fee+' ka payment mil chuka hai. Class join karein [Session link]',
 incomplete:'BNN Masterclass ka registration abhi complete nahi hua hai. '+schedule+'. One-time fee '+fee+'. Agar paise kat gaye hain toh dobara payment na karein. Status ke liye '+cfg.supportEmail+' par contact karein. '+(direct?cfg.paymentURL:'[Registration link]')
};
writeFileSync('campaign-copy.json',JSON.stringify(campaign,null,2));
