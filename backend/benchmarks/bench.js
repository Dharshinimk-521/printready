
const fs = require('fs');
const path = require('path');
const { performance } = require('perf_hooks');

const logger = require('../utils/logger');
const { analyseImage, scoreImage } = require('../services/imageService');
const { getSpec } = require('../services/vendorTemplates');

// Suppress debug, info and warning logs during benchmarking.
logger.level = 'error';

const spec = getSpec('printify', 'tshirt');

const files = [
  path.join(__dirname, 'images', 'small.jpg'),
  path.join(__dirname, '..', 'fixtures', 'good.png'),
  path.join(__dirname, 'images', 'large.jpg')
];

const runs = 50;

async function validateImage(buffer) {
  const analysis = await analyseImage(buffer, spec);
  return scoreImage(analysis, spec);
}

function percentile(arr, p) {
  const sorted = [...arr].sort((a, b) => a - b);
  return sorted[
    Math.min(sorted.length - 1, Math.floor(sorted.length * p))
  ];
}

async function run(file, concurrency) {
  const buffer = fs.readFileSync(file);

  // Warm-up: these three runs are not included in the measurements.
  for (let i = 0; i < 3; i++) {
    await validateImage(buffer);
  }

  const times = [];
  const start = performance.now();

  // Process 50 images in batches of the selected concurrency.
  for (let i = 0; i < runs; i += concurrency) {
    await Promise.all(
      Array.from({ length: concurrency }, async () => {
        const taskStart = performance.now();

        await validateImage(buffer);

        times.push(performance.now() - taskStart);
      })
    );
  }

  const seconds = (performance.now() - start) / 1000;
  const filename = path.basename(file);

  return `| ${filename} | ${concurrency} | ${percentile(times, 0.5).toFixed(0)} | ${percentile(times, 0.95).toFixed(0)} | ${(runs / seconds).toFixed(2)} |`;
}

async function main() {
  const results = [
    '| File | Concurrency | p50 (ms) | p95 (ms) | Throughput (files/s) |',
    '|---|---:|---:|---:|---:|'
  ];

  for (const file of files) {
    if (!fs.existsSync(file)) {
      throw new Error(`Missing benchmark image: ${file}`);
    }

    for (const concurrency of [1, 10]) {
      results.push(await run(file, concurrency));
    }
  }

  console.log(results.join('\n'));
}

main().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
