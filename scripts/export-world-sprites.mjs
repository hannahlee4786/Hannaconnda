import sharp from "sharp";
// AI-assisted directional master, kept intact. Normalize each foot baseline and use
// the same native 50px height as the approved cast; never resample at runtime.
const source = "public/art/jules-directions-master.png";
const m = await sharp(source).metadata();
const tiles = [];
for (let row = 0; row < 3; row++)
  for (let col = 0; col < 4; col++) {
    const left = Math.round((col * m.width) / 4),
      top = Math.round((row * m.height) / 3);
    const cell = await sharp(source)
      .extract({
        left,
        top,
        width: Math.round(((col + 1) * m.width) / 4) - left,
        height: Math.round(((row + 1) * m.height) / 3) - top,
      })
      .png()
      .toBuffer();
    const input = await sharp(cell)
      .trim()
      .resize({ width: 36, height: 46, fit: "inside", kernel: "nearest" })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    for (let i = 3; i < input.data.length; i += 4)
      input.data[i] = input.data[i] >= 128 ? 255 : 0;
    tiles.push({
      input: await sharp(input.data, { raw: input.info }).png().toBuffer(),
      left: col * 40 + Math.floor((40 - input.info.width) / 2),
      top: row * 50 + 48 - input.info.height,
    });
  }
await sharp({
  create: {
    width: 160,
    height: 150,
    channels: 4,
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  },
})
  .composite(tiles)
  .png({ palette: true, colours: 16, dither: 0 })
  .toFile("public/art/jules-directions-game.png");
console.log(
  "Exported Jules: down/up/left/right columns; idle/stride A/stride B rows; 40×50 cells.",
);

const npcSource = "public/art/coworker-directions-master.png";
const npcMeta = await sharp(npcSource).metadata();
const npcTiles = [];
for (let row = 0; row < 4; row++)
  for (let col = 0; col < 4; col++) {
    // The generated Dev profiles are reversed; normalize the public atlas contract.
    const sourceCol = row === 0 && col >= 2 ? 5 - col : col;
    const left = Math.round((sourceCol * npcMeta.width) / 4),
      top = Math.round((row * npcMeta.height) / 4);
    const cell = await sharp(npcSource)
      .extract({
        left,
        top,
        width: Math.round(((sourceCol + 1) * npcMeta.width) / 4) - left,
        height: Math.round(((row + 1) * npcMeta.height) / 4) - top,
      })
      .png()
      .toBuffer();
    const input = await sharp(cell)
      .trim()
      .resize({ width: 36, height: 46, fit: "inside", kernel: "nearest" })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    for (let i = 3; i < input.data.length; i += 4)
      input.data[i] = input.data[i] >= 128 ? 255 : 0;
    npcTiles.push({
      input: await sharp(input.data, { raw: input.info }).png().toBuffer(),
      left: col * 40 + Math.floor((40 - input.info.width) / 2),
      top: row * 50 + 48 - input.info.height,
    });
  }
await sharp({
  create: {
    width: 160,
    height: 200,
    channels: 4,
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  },
})
  .composite(npcTiles)
  .png({ palette: true, colours: 16, dither: 0 })
  .toFile("public/art/coworker-directions-game.png");
console.log(
  "Exported coworkers: down/up/left/right columns; Dev/Robin/Mara/Jo rows; shared 40×50 anchors.",
);

// Full-body strides replace the earlier lower-body-only arrival animation.
const walkTiles = [];
for (const [index, person] of ["dev", "robin", "mara", "jo"].entries()) {
  const source = `public/art/${person}-walk-master.png`;
  const meta = await sharp(source).metadata();
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 4; col++) {
      const left = Math.round((col * meta.width) / 4),
        top = Math.round((row * meta.height) / 3);
      const cell = await sharp(source)
        .extract({
          left,
          top,
          width: Math.round(((col + 1) * meta.width) / 4) - left,
          height: Math.round(((row + 1) * meta.height) / 3) - top,
        })
        .png()
        .toBuffer();
      let image = sharp(cell).trim();
      // Inspection found Dev's third-column profiles facing right in every row,
      // and the idle fourth-column profile facing left. Correct orientation only.
      if (person === "dev" && (col === 2 || (col === 3 && row === 0)))
        image = image.flop();
      const input = await image
        .resize({ width: 36, height: 46, fit: "inside", kernel: "nearest" })
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      for (let i = 3; i < input.data.length; i += 4)
        input.data[i] = input.data[i] >= 128 ? 255 : 0;
      walkTiles.push({
        input: await sharp(input.data, { raw: input.info }).png().toBuffer(),
        left: col * 40 + Math.floor((40 - input.info.width) / 2),
        top: (index * 3 + row) * 50 + 48 - input.info.height,
      });
    }
}
await sharp({
  create: {
    width: 160,
    height: 600,
    channels: 4,
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  },
})
  .composite(walkTiles)
  .png({ palette: true, colours: 16, dither: 0 })
  .toFile("public/art/coworker-walk-game.png");
console.log(
  "Exported full-body coworker strides: 4 directions, 3 poses per person, 12 rows, opposite arm/leg swing.",
);

// Anchor the feet and measure hair-to-sole body height, not the raised can.
const waterSource = "public/art/jules-watering-master-v3.png";
const waterMeta = await sharp(waterSource).metadata();
const waterTiles = [];
for (let col = 0; col < 3; col++) {
  const left = Math.round((col * waterMeta.width) / 3);
  const { data, info } = await sharp(waterSource)
    .extract({
      left,
      top: 0,
      width: Math.round(((col + 1) * waterMeta.width) / 3) - left,
      height: waterMeta.height,
    })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let bottom = 0,
    hairTop = info.height,
    footLeft = info.width,
    footRight = 0;
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++) {
      const i = (y * info.width + x) * 4;
      const [r, g, b, a] = data.subarray(i, i + 4);
      if (a < 128) continue;
      bottom = Math.max(bottom, y);
      if (
        x > info.width * 0.42 &&
        x < info.width * 0.58 &&
        r >= 45 &&
        r <= 95 &&
        g >= 20 &&
        g <= 70 &&
        b >= 15 &&
        b <= 60 &&
        r > g * 1.12
      )
        hairTop = Math.min(hairTop, y);
    }
  for (let y = bottom - 35; y <= bottom; y++)
    for (let x = 0; x < info.width; x++)
      if (data[(y * info.width + x) * 4 + 3] >= 128) {
        footLeft = Math.min(footLeft, x);
        footRight = Math.max(footRight, x);
      }
  const scale = 44 / (bottom - hairTop);
  for (let i = 3; i < data.length; i += 4) data[i] = data[i] >= 128 ? 255 : 0;
  const input = await sharp(data, { raw: info })
    .resize(Math.round(info.width * scale), Math.round(info.height * scale), {
      kernel: "nearest",
    })
    .png()
    .toBuffer();
  const scaled = await sharp(input)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let resizedBottom = 0;
  for (let y = 0; y < scaled.info.height; y++)
    for (let x = 0; x < scaled.info.width; x++)
      if (scaled.data[(y * scaled.info.width + x) * 4 + 3] >= 128)
        resizedBottom = y;
  waterTiles.push({
    input,
    left: col * 64 + 32 - Math.round(((footLeft + footRight) / 2) * scale),
    top: 76 - resizedBottom,
  });
  console.log(
    `Water frame ${col}: body ${hairTop}..${bottom}, native scale ${scale.toFixed(4)}`,
  );
}
// Freeze approved pouring cells and their palette while correcting the first hold.
const reference = await sharp("public/art/jules-watering-game-v1.png")
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const palette = [];
const seen = new Set();
for (let i = 0; i < reference.data.length; i += 4)
  if (reference.data[i + 3]) {
    const key = reference.data.subarray(i, i + 3).join(",");
    if (!seen.has(key)) {
      seen.add(key);
      palette.push([...reference.data.subarray(i, i + 3)]);
    }
  }
const candidate = await sharp({
  create: {
    width: 192,
    height: 80,
    channels: 4,
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  },
})
  .composite(waterTiles)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
for (let y = 0; y < 80; y++)
  for (let x = 0; x < 192; x++) {
    const i = (y * 192 + x) * 4;
    if (x >= 64) {
      reference.data.copy(candidate.data, i, i, i + 4);
      continue;
    }
    if (candidate.data[i + 3] < 128) {
      reference.data.copy(candidate.data, i, 0, 4);
      continue;
    }
    let closest = palette[0],
      distance = Infinity;
    for (const color of palette) {
      const d = color.reduce(
        (sum, c, index) => sum + (c - candidate.data[i + index]) ** 2,
        0,
      );
      if (d < distance) {
        distance = d;
        closest = color;
      }
    }
    for (let c = 0; c < 3; c++) candidate.data[i + c] = closest[c];
    candidate.data[i + 3] = 255;
  }
await sharp(candidate.data, { raw: candidate.info })
  .png({ palette: true, colours: 16, dither: 0 })
  .toFile("public/art/jules-watering-game.png");
