import sharp from "sharp";
import { writeFile } from "node:fs/promises";

// Local generated edits are composited into authorized regions only. All other
// decoded pixels stay identical to the accepted office before the correction.
async function finalize(base, candidate, output, regions) {
  const { width, height } = await sharp(base).metadata();
  const aligned = await sharp(candidate)
    .resize(width, height, { fit: "fill", kernel: "nearest" })
    .png()
    .toBuffer();
  const layers = [];
  for (const region of regions) {
    layers.push({
      input: await sharp(aligned).extract(region).png().toBuffer(),
      left: region.left,
      top: region.top,
    });
  }
  await sharp(base).composite(layers).png().toFile(output);
  const before = await sharp(base).ensureAlpha().raw().toBuffer();
  const after = await sharp(output).ensureAlpha().raw().toBuffer();
  let changedInside = 0,
    changedOutside = 0;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (!before.subarray(i, i + 4).equals(after.subarray(i, i + 4))) {
        if (
          regions.some(
            (r) =>
              x >= r.left &&
              x < r.left + r.width &&
              y >= r.top &&
              y < r.top + r.height,
          )
        )
          changedInside++;
        else changedOutside++;
      }
    }
  if (changedOutside) throw Error("Office edit changed unauthorized pixels");
  return { output, width, height, regions, changedInside, changedOutside };
}
const results = [];
results.push(
  await finalize(
    "public/art/offices/masters/ceo-before-details.png",
    "public/art/offices/masters/ceo-interior-entry-candidate.png",
    "public/art/offices/rank-8-ceo.png",
    [
      { left: 1448, top: 41, width: 193, height: 380 },
      { left: 1090, top: 366, width: 172, height: 83 },
      { left: 1174, top: 449, width: 88, height: 39 },
    ],
  ),
);
results.push(
  await finalize(
    "public/art/offices/masters/vp-before-decanter.png",
    "public/art/offices/masters/vp-decanter-candidate.png",
    "public/art/offices/rank-7-vp.png",
    [{ left: 1250, top: 270, width: 147, height: 112 }],
  ),
);
results.push(
  await finalize(
    "public/art/offices/masters/director-before-table.png",
    "public/art/offices/masters/director-table-candidate.png",
    "public/art/offices/rank-6-director.png",
    [{ left: 366, top: 697, width: 102, height: 126 }],
  ),
);
// Preserve books exactly: use generated backing only at exposed blue skyline
// pixels within the two shelf gaps; every foreground pixel remains original.
{
  const base = "public/art/offices/masters/vp-before-backing.png";
  const candidate = "public/art/offices/masters/vp-backing-candidate.png";
  const output = "public/art/offices/rank-7-vp.png";
  const { width, height } = await sharp(base).metadata();
  const before = await sharp(base).ensureAlpha().raw().toBuffer();
  const generated = await sharp(candidate)
    .resize(width, height, { fit: "fill", kernel: "nearest" })
    .ensureAlpha()
    .raw()
    .toBuffer();
  const after = Buffer.from(before);
  const regions = [
    { left: 824, top: 240, width: 70, height: 73 },
    { left: 746, top: 328, width: 68, height: 65 },
  ];
  let changedInside = 0;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4,
        r = before[i],
        g = before[i + 1],
        b = before[i + 2];
      if (
        regions.some(
          (z) =>
            x >= z.left &&
            x < z.left + z.width &&
            y >= z.top &&
            y < z.top + z.height,
        ) &&
        g > 35 &&
        g > r * 1.1 &&
        b > r * 1.2
      ) {
        generated.copy(after, i, i, i + 4);
        changedInside++;
      }
    }
  await sharp(after, { raw: { width, height, channels: 4 } })
    .png()
    .toFile(output);
  let changedOutside = 0;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (
        !before.subarray(i, i + 4).equals(after.subarray(i, i + 4)) &&
        !regions.some(
          (z) =>
            x >= z.left &&
            x < z.left + z.width &&
            y >= z.top &&
            y < z.top + z.height,
        )
      )
        changedOutside++;
    }
  if (changedOutside) throw Error("Backing edit escaped shelf regions");
  results.push({
    output,
    width,
    height,
    regions,
    changedInside,
    changedOutside,
    mask: "Exposed blue skyline only; original books/plant/wood pixels preserved",
  });
}
// The generated candidate retained a window stripe. Finish by compositing its
// adjacent opaque walnut backing into cool-colored residual window pixels only.
{
  const base = "public/art/offices/masters/vp-before-mullion.png";
  const output = "public/art/offices/rank-7-vp.png";
  const { width, height } = await sharp(base).metadata();
  const before = await sharp(base).ensureAlpha().raw().toBuffer();
  const after = Buffer.from(before);
  const regions = [
    { left: 878, top: 240, width: 18, height: 27 },
    { left: 746, top: 328, width: 68, height: 65 },
  ];
  let changedInside = 0;
  for (const region of regions) {
    const patch = await sharp(
      "public/art/offices/masters/vp-mullion-candidate.png",
    )
      .extract({ left: 838, top: 242, width: 30, height: 20 })
      .resize(region.width, region.height, { fit: "fill", kernel: "nearest" })
      .ensureAlpha()
      .raw()
      .toBuffer();
    for (let y = 0; y < region.height; y++)
      for (let x = 0; x < region.width; x++) {
        const i = ((region.top + y) * width + region.left + x) * 4,
          j = (y * region.width + x) * 4;
        const r = before[i],
          g = before[i + 1],
          b = before[i + 2];
        if (region.top === 240 || (b > r * 1.08 && b > g * 1.05 && g > 15)) {
          patch.copy(after, i, j, j + 4);
          changedInside++;
        }
      }
  }
  await sharp(after, { raw: { width, height, channels: 4 } })
    .png()
    .toFile(output);
  let changedOutside = 0;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (
        !before.subarray(i, i + 4).equals(after.subarray(i, i + 4)) &&
        !regions.some(
          (z) =>
            x >= z.left &&
            x < z.left + z.width &&
            y >= z.top &&
            y < z.top + z.height,
        )
      )
        changedOutside++;
    }
  if (changedOutside) throw Error("Mullion correction escaped region");
  results.push({
    output,
    width,
    height,
    regions,
    changedInside,
    changedOutside,
    mask: "Residual cool window pixels only; generated adjacent brown backing composited over retained mullion and blue fringe",
  });
}
await writeFile(
  "docs/art-direction/office-detail-preservation.json",
  JSON.stringify(results, null, 2) + "\n",
);
console.log(
  results
    .map(
      (r) =>
        `${r.output}: ${r.changedInside} changed target pixels, ${r.changedOutside} outside`,
    )
    .join("\n"),
);
