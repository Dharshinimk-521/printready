
// Generates 30 synthetic images with controlled properties
// for testing PrintReady's image validation engine.
// Saves all images in backend/fixtures.
// Does not modify application code.

const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const output = path.join(__dirname, "../fixtures");
fs.mkdirSync(output, { recursive: true });

function createPixels(width, height, channels = 3) {
  const data = Buffer.alloc(width * height * channels);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const value = ((x % 32 < 16) === (y % 32 < 16)) ? 230 : 30;
      const i = (y * width + x) * channels;

      data[i] = value;
      data[i + 1] = value;
      data[i + 2] = value;

      if (channels === 4) {
        data[i + 3] = (x % 20 < 10) ? 255 : 0;
      }
    }
  }

  return data;
}

async function createImage(name, width, height, options = {}) {
  const channels = options.alpha ? 4 : 3;
  const pixels = createPixels(width, height, channels);

  let image = sharp(pixels, {
    raw: { width, height, channels },
  });

  if (options.blur) image = image.blur(options.blur);

  if (options.format === "jpeg") {
    image = image.jpeg({ quality: options.quality || 90 });
  } else {
    image = image.png();
  }

  await image.toFile(path.join(output, name));
}

async function main() {
  const fixtures = [
    // 5 good-quality images
    ["good.png", 4500, 5400, {}],
    ["good_02.png", 4500, 5400, {}],
    ["good_03.png", 4500, 5400, {}],
    ["good_04.png", 4500, 5400, {}],
    ["good_05.png", 4500, 5400, {}],

    // 5 low-resolution images
    ["low_dimensions.png", 600, 700, {}],
    ["low_dimensions_02.png", 1000, 1200, {}],
    ["low_dimensions_03.png", 2000, 2400, {}],
    ["low_dimensions_04.png", 3000, 3600, {}],
    ["low_dimensions_05.png", 4000, 4800, {}],

    // 5 aspect-ratio variations
    ["wrong_aspect.png", 4050, 5400, {}],
    ["wrong_aspect_02.png", 4200, 5400, {}],
    ["wrong_aspect_03.png", 4500, 5100, {}],
    ["wrong_aspect_04.png", 4500, 4860, {}],
    ["wrong_aspect_05.png", 4500, 5000, {}],

    // 5 blurry images
    ["blurry.png", 4500, 5400, { blur: 20 }],
    ["blurry_02.png", 4500, 5400, { blur: 20 }],
    ["blurry_03.png", 4500, 5400, { blur: 20 }],
    ["blurry_04.png", 4500, 5400, { blur: 20 }],
    ["blurry_05.png", 4500, 5400, { blur: 20 }],

    // 5 transparent images
    ["transparent.png", 4500, 5400, { alpha: true }],
    ["transparent_02.png", 4500, 5400, { alpha: true }],
    ["transparent_03.png", 4500, 5400, { alpha: true }],
    ["transparent_04.png", 4500, 5400, { alpha: true }],
    ["transparent_05.png", 4500, 5400, { alpha: true }],

    // 5 JPEG compression variations
    ["small_file.jpeg", 4500, 5400, { format: "jpeg", quality: 5 }],
    ["small_file_02.jpeg", 4500, 5400, { format: "jpeg", quality: 10 }],
    ["small_file_03.jpeg", 4500, 5400, { format: "jpeg", quality: 15 }],
    ["small_file_04.jpeg", 4500, 5400, { format: "jpeg", quality: 20 }],
    ["small_file_05.jpeg", 4500, 5400, { format: "jpeg", quality: 25 }]
  ];

  for (const [name, width, height, options] of fixtures) {
    await createImage(name, width, height, options);
  }

  console.log(`Generated ${fixtures.length} synthetic test images.`);
}

main().catch(console.error);
