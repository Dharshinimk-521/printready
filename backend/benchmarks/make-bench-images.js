
const sharp = require('sharp');
const fs = require('fs');

fs.mkdirSync('backend/benchmarks/images', { recursive: true });

async function make(file, width, height, quality, sigma) {
  await sharp({
    create: {
      width,
      height,
      channels: 3,
      background: '#808080',
      noise: {
        type: 'gaussian',
        mean: 128,
        sigma
      }
    }
  })
    .jpeg({ quality })
    .withMetadata({ density: 300 })
    .toFile(file);

  const sizeMB = fs.statSync(file).size / 1024 / 1024;
  console.log(`${file}: ${sizeMB.toFixed(2)} MB`);
}

async function main() {
    await make(
        'backend/benchmarks/images/small.jpg',
        1500, 1800, 85, 40
    );

    await make(
        'backend/benchmarks/images/large.jpg',
        4500, 5400, 85, 50
    );
}

main().catch(console.error);
