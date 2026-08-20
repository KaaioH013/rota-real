import sharp from "sharp";

const src = "public/brand/rota-real-icon.png";
const outDir = "public/brand";

async function resizeSquare(size, out) {
  await sharp(src)
    .resize(size, size, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toFile(out);
  console.log("wrote", out);
}

async function maskable(size, out) {
  // Conteúdo importante no centro (~72%) para safe zone maskable (~80%).
  const logoSize = Math.round(size * 0.72);
  const logo = await sharp(src)
    .resize(logoSize, logoSize, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();
  const left = Math.round((size - logoSize) / 2);
  const top = Math.round((size - logoSize) / 2);
  await sharp({
    create: {
      width: size,
      height: size,
      channels: 3,
      background: { r: 16, g: 34, b: 29 },
    },
  })
    .composite([{ input: logo, left, top }])
    .png()
    .toFile(out);
  console.log("wrote", out);
}

async function appleTouch(out) {
  await sharp(src)
    .resize(180, 180, { fit: "cover" })
    .flatten({ background: { r: 0, g: 0, b: 0 } })
    .png()
    .toFile(out);
  console.log("wrote", out);
}

await resizeSquare(192, `${outDir}/icon-192.png`);
await resizeSquare(512, `${outDir}/icon-512.png`);
await maskable(512, `${outDir}/icon-512-maskable.png`);
await appleTouch(`${outDir}/apple-touch-icon.png`);
await sharp(src).resize(32, 32).png().toFile(`${outDir}/favicon-32.png`);
await sharp(src).resize(48, 48).png().toFile(`${outDir}/favicon-48.png`);
await sharp(src).resize(32, 32).png().toFile("public/favicon.png");
console.log("pwa icons ok");
