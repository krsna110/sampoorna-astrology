# Sampoorna on Hostinger

Use the separate **Sampoorna-Hostinger-Upload.zip** for hosting. Keep this source folder private. It contains the build scripts, tests, campaign copy and optional Node service.

1. Back up the existing site. In Hostinger File Manager, open the document root configured for **sampoorna.theadslancer.com**. Check the subdomain path before replacing files.
2. Upload the deployment ZIP and select **Extract here**. Make sure index.html, styles.css, schedule.js, script.js, the three other HTML pages and assets/ sit directly in that document root. If the extractor creates a folder, move its contents up one level.
3. Remove the uploaded ZIP after extraction. Clear any Hostinger or CDN cache. Open the site in a private window and check the price, mentor photos, class preview, FAQs and mobile booking button.

The buttons open a real ₹49 Razorpay page. The next date is unconfirmed. The displayed time is 12 PM IST. Confirm the schedule, refund terms and how buyers receive joining instructions before promoting the page. The static build leaves confirmation and delivery to Razorpay and the organiser. It has no local receipt database or automatic WhatsApp delivery. The existing Meta Pixel is restricted to the configured HTTPS domain. A checkout click does not confirm payment.

## Rebuild after edits

Edit offer.json and the source files listed in README.md. Run these commands in this folder with Node 22.13 or later and Python 3. No npm or pip packages are required for this export.

```
npm run build
npm test
python pack-hostinger.py
```

The export removes requests to the optional Node reporting endpoints and versions the stylesheet and scripts to avoid stale browser caches. It includes all assets used by the current site. The original unused gallery and chat screenshots remain in GitHub.
