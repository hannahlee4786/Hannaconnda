import sharp from "sharp";
import { mkdir } from "node:fs/promises";

// Preserve the masters; game sprites use a coarse grid and hard transparency.
async function hardPixels(input, output) {
  const { data, info } = await sharp(input)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4)
    data[i + 3] = data[i + 3] >= 128 ? 255 : 0;
  await sharp(data, { raw: info })
    .png({ palette: true, colours: 16, dither: 0 })
    .toFile(output);
}
const idle = await sharp("public/art/office-cast-pixel.png")
  .resize(150, 50, { kernel: "nearest", fit: "fill" })
  .png()
  .toBuffer();
await hardPixels(idle, "public/art/office-cast-idle-game.png");
const source = "public/art/office-cast-actions-pixel.png";
const metadata = await sharp(source).metadata();
const tiles = [];
for (let row = 0; row < 5; row++) {
  const top = Math.round((row * metadata.height) / 5);
  const bottom = Math.round(((row + 1) * metadata.height) / 5);
  for (let column = 0; column < 4; column++) {
    const left = Math.round((column * metadata.width) / 4);
    const right = Math.round(((column + 1) * metadata.width) / 4);
    const input = await sharp(source)
      .extract({ left, top, width: right - left, height: bottom - top })
      .resize(40, 50, {
        fit: "contain",
        kernel: "nearest",
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .png()
      .toBuffer();
    tiles.push({ input, left: column * 40, top: row * 50 });
  }
}
const actions = await sharp({
  create: {
    width: 160,
    height: 250,
    channels: 4,
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  },
})
  .composite(tiles)
  .png()
  .toBuffer();
await hardPixels(actions, "public/art/office-cast-actions-game.png");
if (process.argv.includes("--preview")) {
  const output = "../../outputs/first-promotion-evidence";
  await mkdir(output, { recursive: true });
  await sharp("public/art/office-cast-idle-game.png")
    .resize(1200, 400, { kernel: "nearest" })
    .toFile(`${output}/cast-true-pixels.png`);
  await sharp("public/art/office-cast-actions-game.png")
    .resize(768, 1200, { kernel: "nearest" })
    .toFile(`${output}/actions-true-pixels.png`);
}
console.log(
  "Exported 16-color native sprite atlases: idle 150x50; actions 160x250 (40x50 cells).",
);
