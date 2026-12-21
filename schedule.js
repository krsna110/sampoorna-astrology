// Dates are calendar dates in India regardless of the visitor's local zone.
function scheduleFor(c, now=Date.now()){
 const valid=/^\d{4}-\d{2}-\d{2}$/.test(c.date) &&
   /^([01]\d|2[0-3]):[0-5]\d$/.test(c.time);
 const stamp=valid?Date.parse(c.date+'T'+c.time+':00+05:30'):NaN;
 const future=stamp>now && new Date(stamp+19800000).toISOString().slice(0,10)===c.date;
 const hosted=c.checkoutMode==='hosted';
 const eligible=hosted ? (c.date===null||future) : future &&
   [c.replayDetails,c.guidanceDetails,c.certificateDetails,c.refundPolicy].every(v=>typeof v==='string'&&!!v.trim());
 const live=eligible && c.registrationOpen===true &&
   Number.isSafeInteger(c.price) && c.price>0 &&
   /^https:\/\/(rzp\.io|pages\.razorpay\.com)\/[A-Za-z0-9/_-]+$/.test(c.paymentURL);
 return {stamp,future,live,hosted};
}
globalThis.scheduleFor=scheduleFor;
