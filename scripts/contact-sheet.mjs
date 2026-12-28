import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const dir = path.resolve("public/images/modules");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".jpg")).sort();
const cols = 6;
const cw = 220;
const ch = 150;
const th = 170;
const rows = Math.ceil(files.length / cols);
const W = cols * cw;
const H = rows * th;

const composites = [];
for (let i = 0; i < files.length; i++) {
  const x = (i % cols) * cw;
  const y = Math.floor(i / cols) * th;
  const buf = await sharp(path.join(dir, files[i])).resize(cw - 8, ch - 8, { fit: "cover" }).jpeg({ quality: 70 }).toBuffer();
  composites.push({ input: buf, left: x + 4, top: y + 4 });
  const label = files[i].replace(".jpg", "");
  composites.push({
    input: Buffer.from(`<svg width="${cw}" height="20" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#111827"/><text x="6" y="14" font-family="Arial" font-size="11" fill="#ffffff">${label}</text></svg>`),
    left: x,
    top: y + ch,
  });
}

const out = path.resolve(process.env.TEMP || "/tmp", "opencode", "module-contact-sheet.jpg");
fs.mkdirSync(path.dirname(out), { recursive: true });
await sharp({ create: { width: W, height: H, channels: 3, background: "#0b1220" } })
  .composite(composites)
  .jpeg({ quality: 78 })
  .toFile(out);
console.log(out, W, H, files.length);
