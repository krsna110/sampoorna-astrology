"""Run after npm run build. Uses only the Python standard library."""
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
from time import localtime

root = Path(__file__).resolve().parent
offer = json.loads((root / "offer.json").read_text(encoding="utf-8"))
if offer["checkoutMode"] != "hosted":
    raise SystemExit("This ZIP requires hosted Razorpay checkout. Server verification needs a Node host.")

pages = ["index.html", "about.html", "privacy-policy.html", "thankyou.html"]
files = {file: (root / file).read_bytes() for file in ["styles.css", "script.js", "schedule.js"]}
for file in sorted((root / "assets").rglob("*")):
    if file.is_file() and file.suffix.lower() in {".txt", ".webp", ".svg", ".woff2", ".png", ".jpg", ".mp4", ".vtt"}:
        files[file.relative_to(root).as_posix()] = file.read_bytes()

# The shared hosting package has no Node reporting endpoints. Keep Meta events.
client = files["script.js"].decode("utf-8")
start = client.index("if(page==='index' && production)fetch('api/visit'")
end = client.index("const {stamp:start,hosted}", start)
client = client[:start] + client[end:]
start = client.index("  if(production)fetch('api/checkout'")
end = client.index("  return;", start)
files["script.js"] = (client[:start] + client[end:]).encode("utf-8")

for page in pages:
    html = (root / page).read_text(encoding="utf-8")
    if json.loads(html.split('id="offer-data">',1)[1].split("</script>",1)[0]) != offer:
        raise SystemExit("Rebuild the site with npm run build before packaging.")
    for file in ("styles.css", "schedule.js", "script.js"):
        version = hashlib.sha256(files[file]).hexdigest()[:12]
        html = html.replace('"' + file + '"', '"' + file + '?v=' + version + '"')
    files[page] = html.encode("utf-8")

with ZipFile(root / "Sampoorna-Hostinger-Upload.zip", "w", ZIP_DEFLATED) as archive:
    for name, content in files.items():
        entry = ZipInfo(name, localtime()[:6])
        entry.create_system = 3
        entry.external_attr = 0o100644 << 16
        archive.writestr(entry, content, compress_type=ZIP_DEFLATED)
print("Created Hostinger upload ZIP with", len(files), "files.")
