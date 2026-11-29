import sharp from "sharp";
import { mkdir } from "node:fs/promises";
const rooms = [
  ["Junior", "public/art/office-room-refined.png"],
  ["Engineer", "public/art/offices/rank-2-engineer.png"],
  ["Senior Engineer", "public/art/offices/rank-3-senior.png"],
  ["Team Lead", "public/art/offices/rank-4-lead.png"],
  ["Manager", "public/art/offices/rank-5-manager.png"],
  ["Director", "public/art/offices/rank-6-director.png"],
  ["Vice President", "public/art/offices/rank-7-vp.png"],
  ["CEO", "public/art/offices/rank-8-ceo.png"],
];
const layers = [];
for (const [i, [title, path]] of rooms.entries()) {
  const left = 24 + (i % 2) * 664,
    top = 24 + Math.floor(i / 2) * 410;
  layers.push({
    input: Buffer.from(
      `<svg width="640" height="34"><text x="0" y="25" fill="#efe9d4" font-family="monospace" font-size="22">${i + 1}. ${title}</text></svg>`,
    ),
    left,
    top,
  });
  layers.push({
    input: await sharp(path)
      .resize(640, 360, { fit: "fill", kernel: "nearest" })
      .png()
      .toBuffer(),
    left,
    top: top + 40,
  });
}
await mkdir("docs/art-direction", { recursive: true });
await sharp({
  create: { width: 1352, height: 1664, channels: 3, background: "#304b43" },
})
  .composite(layers)
  .png()
  .toFile("docs/art-direction/office-progression-contact-sheet.png");
