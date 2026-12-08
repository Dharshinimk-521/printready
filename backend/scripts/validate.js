//Runs the image validation engine against the fixtures,
//  compares actual results with expected 
//  and calculates the percentage of matching checks.
const fs = require("fs");
const path = require("path");

const { analyseImage, scoreImage } = require("../services/imageService");
const { getSpec } = require("../services/vendorTemplates");

const fixturesDir = path.join(__dirname, "../fixtures");
const expected = require("../fixtures/expected.json");
const spec = getSpec("printify", "tshirt");

async function main() {
  let total = 0;
  let correct = 0;

  for (const [filename, expectedChecks] of Object.entries(expected)) {
    const buffer = fs.readFileSync(path.join(fixturesDir, filename));

    const analysis = await analyseImage(buffer, spec);
    const result = scoreImage(analysis, spec);

    const actualChecks = Object.fromEntries(
      result.checks.map(check => [check.label, check.status])
    );

    for (const [label, expectedStatus] of Object.entries(expectedChecks)) {
      total++;

      const actualStatus = actualChecks[label];
      const matched = actualStatus === expectedStatus;

      if (matched) correct++;

      console.log(
        `${filename} | ${label} | Expected: ${expectedStatus} | Actual: ${actualStatus ?? "MISSING"} | ${matched ? "PASS" : "FAIL"}`
      );
    }
  }

  console.log("\n--- Validation Summary ---");
  console.log(`Correct checks: ${correct}/${total}`);
  console.log(`Validation accuracy: ${((correct / total) * 100).toFixed(2)}%`);
}

main().catch(console.error);
