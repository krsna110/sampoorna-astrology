# Sampoorna Astrology · BNN registration

The registration buttons open [Sampoorna's ₹49 Razorpay page](https://rzp.io/rzp/srzIOft) directly. In `hosted` mode Razorpay handles payment and the organiser manages confirmation and joining instructions. A click only counts as a checkout handoff. The site cannot confirm purchases or deliver a private invitation without the verification service.

A null date keeps the hosted link available while the next class date is unconfirmed. Set `registrationOpen` to false and rebuild to pause the buttons. Once a date is specified, the script switches to batch updates at the scheduled start. Set the same cutoff in Razorpay because a static HTML link can still be used with JavaScript off. Check the date, refund terms, access details and the payment page's post-payment instructions before publishing.

 No credentials or live deployments are included.

## Preview and publish

Open [the landing page](index.html) directly, or run `npm start` with Node 22.13+ from this folder and open [the local site](http://127.0.0.1:8795). There are no third-party packages to install. Node 22 may print an experimental SQLite warning.

Edit `offer.json` for the offer, `build.mjs` for copy and layout, `art.mjs` for illustrations, and `styles.css` and `script.js` for presentation and interaction. Run `npm run build` and `npm test` after edits. Restart the server to pick up changed files. Never put secrets in the offer file. Its contents are public.

For hosted checkout, static hosting of the four root HTML files, `styles.css`, `script.js`, `schedule.js` and `assets/` is sufficient for the visible pages. Use the Node server for the conversion report and verified access. Publish only the public files and required API routes through HTTPS. Keep the database, source, logs and secrets outside the web root. Use a single service instance and persistent storage. Back up the existing deployment before replacing it. If a smoke test fails, restore the previous build with booking disabled and pause the payment page.

## Optional server-verified registration

To switch from direct links to server verification, set `checkoutMode` to `verified` and `registrationOpen` to false during setup. The following instructions apply to verified mode.

1. Confirm the next date, refund terms, certificate conditions and delivery process for personal guidance. Set `date` to YYYY-MM-DD, retaining local Indian time 12:00, and fill `replayDetails` (delivery method and access period), `refundPolicy`, `certificateDetails` and `guidanceDetails` in Hinglish. The no-payment state stays active if any of these fields are missing. The registration button expires at the scheduled start using the visitor and server clocks.
2. Check that the public WhatsApp invite from Sampoorna's original privacy page is active and intended for general enquiries. Replace it with a separate enquiry chat if needed. Confirm the published mentor images, quoted review excerpts, privacy copy, contact details, use of Meta Pixel and necessary consent before launch. The course preview is a worked example. To add the mentor's actual lesson clip, place an MP4 and captions VTT in `assets/` and specify their filenames in `video` and `captions`.
3. Use a dedicated Razorpay page for this batch. Confirm the ₹49 page in `paymentURL` supports the batch identifier described below. Update the link if a dedicated checkout is needed. Confirm the ₹49 amount. Close any previous page and set the provider's registration cutoff independently. Removing a link from this site cannot disable the old external URL.
4. Set the checkout heading to **Live BNN Masterclass with Dr. Anchal Rana · ₹49**. Put the confirmed full date, 12 PM IST and 90 minutes first. Suggested description follows.

> Simple Hinglish mein Bhrigu Nandi Nadi ke basics seekhiye. Live kundli demo dekhiye aur apne sawaal poochhiye. Har paid participant ko recording, eBook, study material aur personal guidance milegi. Certificate completion ke baad milega. Joining details ke liye checkout par apna WhatsApp number dein.

5. Configure the success redirect to the site's `/thankyou.html`. The page accepts an optional Razorpay payment ID and asks for the checkout email to check the receipt. If there is no ID in the return URL, the buyer can use their receipt. For a cancellation redirect, use `/thankyou.html?status=cancelled` if supported.
6. Set the following **server-only** environment variables.

| Name | Value |
|---|---|
| RAZORPAY_WEBHOOK_SECRET | Secret for the webhook endpoint |
| RECEIPT_KEY | Independent, persistent random key for hashing payment IDs and emails |
| BATCH_FIELD | A trusted, non-editable identifier in the signed payment entity's notes. Default is batch |
| BATCH_TAG | Exact unique value of that field for this batch |
| CLASS_INVITE | Private WhatsApp invitation for paid participants |
| DB_PATH | Persistent SQLite file outside the deployed web directory |
| HOST and PORT | Server binding. Defaults to 127.0.0.1 and 8795 |

7. Subscribe to `payment.captured` and `payment.failed` at `/api/razorpay`. Keep the body unchanged and pass the Razorpay signature through the proxy. [Razorpay events](https://razorpay.com/docs/payments/payment-pages/subscribe-to-webhooks/) and [signature validation](https://razorpay.com/docs/webhooks/validate-test/) describe the provider setup. Confirm in test mode that the page includes an **immutable** batch or page identifier in the payment notes. This is an integration assumption, not a verified attribute of the current account. If absent, map a trusted provider field in payments.mjs and retest before enabling sales. Never match solely on price. The included service supports one active batch at a time. Finish access delivery before switching the active batch.
8. Test on staging using the provider's test account, a test-only payment page, test keys and a separate database. Check correct and incorrect email, two notifications for one payment, failure, cancellation, replay of old notifications, private invitation and calendar reminder. Test pending, active and expired schedules. Verify actual WhatsApp delivery with the organiser. The site provides an invitation after verification. Sending WhatsApp reminders, recordings, certificates and individual guidance remains an organiser or CRM operation.
9. Set `registrationOpen` to true only after staging passes. Rebuild and restart with live settings. Check every CTA and the hosted page on mobile. Serve the site through the Node service so the receipt endpoint works. Enforce HTTPS, edge rate limits and a retention policy at the host. Check the first-visit hosting challenge seen on the original domain.

## Measurement

The original Meta Pixel ID is enabled only on the configured HTTPS production host. Local previews send no Meta events. The receipt page clears query parameters before loading the Pixel. Browser dataLayer events include ViewContent, LandingPageView, CTA_Click, InitiateCheckout, PreviewStep, WhatsAppClick, EmailClick, optional VideoPlay and Purchase after the first verified return. A WhatsApp click does not prove membership.

Use `node server.mjs report` for aggregate counts. A signed capture is counted once per payment ID even when the buyer never returns. The visitor estimate uses a first-party cookie for the latest batch for 90 days. New browsers, cookie clearing, blockers, direct Razorpay traffic and visitors who never load JavaScript can skew the ratio. Use a dedicated campaign checkout and reconcile with Razorpay.

For confirmed joins and attendance, pipe verified payment IDs, one per line, to `node server.mjs record WhatsAppJoin` or `node server.mjs record WebinarAttendance` on the server. Records are idempotent. This requires the same DB_PATH and RECEIPT_KEY. No automatic WhatsApp membership or webinar provider integration is assumed.

Establish a paid baseline first. Then test one change per experiment, starting with the headline and then a real teaching clip. Use the same traffic mix, fee and date window. Choose sample size from baseline traffic. Compare captured payments per unique visitor and monitor attendance. Measure actual mobile LCP, CLS and INP after deployment. No conversion lift has been measured.

## Assets

The two mentor portraits are compressed versions of the supplied website's gallery images 4 and 5. Three reviews are excerpts from that site. The solar mark, zodiac illustration and example kundli were drawn for this redesign. Inter and Lora are included with their open font licences in `assets/`.


## Campaign copy and media

The build generates campaign-copy.json with draft Razorpay, ad, WhatsApp and email text. Fill bracketed links in the appropriate service. Use the confirmation only after verified capture and the incomplete checkout message only for eligible, opted-in contacts without a captured payment. Suppress reminders to non-buyers and follow-ups after purchase or expiry. No messages are sent by this package.

Confirm the agenda and sample chart with the instructor. Add the captioned chart walkthrough (45–90 seconds) using video and captions, and the 45–60 second introduction using mentorVideo and mentorCaptions. Set videoPoster and mentorPoster if needed. Resource preview fields are ebookPreview, replayPreview, guidancePreview and certificatePreview. Each optional studentMedia entry corresponds in order to a quoted reviewer. Supported keys are programme, video, captions, poster and screenshot. Use only consented media, remove private details and confirm which course a student attended. Use local filenames in `assets/`, including WebP, PNG or JPG images, MP4 clips and VTT captions. Filenames accept letters, digits, hyphens and underscores.

Use node server.mjs spend AMOUNT to set total campaign cost in rupees for the current dated batch. Record downstream conversions using node server.mjs record BackendSale with verified payment IDs on standard input. The report estimates distinct visitors and checkout handoffs with first-party batch cookies for 90 days. Cost divides spend by purchases or attendees. Join, attendance and downstream sales rates use captured payments as denominator.

Meta Pixel events include PageView, ViewContent, InitiateCheckout on handoff and Purchase on the first verified return. Purchasers who never return may be absent from Meta. Use the signed webhook report for total purchases. Meta CAPI is disabled. If added, use the same receipt event ID for deduplication. Confirm live delivery and consent in the production environment.
