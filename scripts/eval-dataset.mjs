// Evaluate the curated dataset against the classify API and write a confusion matrix.
//
// Usage:
//   node scripts/eval-dataset.mjs
//   node scripts/eval-dataset.mjs --base-url http://localhost:3000 --delay 3300
//   node scripts/eval-dataset.mjs --limit 2 --out .tmp/eval-smoke.json
//
// Only manifest rows with status "checked" are evaluated. The API is rate
// limited to 20 requests per minute per IP, so the default delay stays under it.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

const ROOT = process.cwd();
const DATASET_DIR = join(ROOT, 'data', 'dataset');
const MANIFEST = join(DATASET_DIR, 'manifest.csv');

const args = process.argv.slice(2);
function argValue(name, fallback) {
  const index = args.indexOf(name);
  return index === -1 ? fallback : args[index + 1];
}

const BASE_URL = argValue('--base-url', 'https://ecosort-taupe.vercel.app').replace(/\/$/, '');
const DELAY_MS = Number(argValue('--delay', '3300'));
const LIMIT = Number(argValue('--limit', '0'));
const today = new Date().toISOString().slice(0, 10);
const OUT = argValue('--out', join('data', 'dataset', `eval-${today}.json`));

const CLASSES = ['organic', 'plastic', 'paper', 'metal', 'glass', 'hazardous'];

function parseCsvLine(line) {
  const fields = [];
  let current = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (quoted) {
      if (char === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (char === '"') {
        quoted = false;
      } else {
        current += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      fields.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  fields.push(current);
  return fields;
}

const rows = readFileSync(MANIFEST, 'utf8')
  .split(/\r?\n/)
  .filter(Boolean)
  .map(parseCsvLine)
  .slice(1)
  .map(([actual, file, status]) => ({ actual, file, status }));

const checked = rows.filter((row) => row.status === 'checked');
const rejected = rows.filter((row) => row.status === 'rejected');
const targets = LIMIT > 0 ? checked.slice(0, LIMIT) : checked;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function classify(file) {
  const imageBase64 = readFileSync(join(DATASET_DIR, file)).toString('base64');

  for (let attempt = 1; attempt <= 3; attempt++) {
    const response = await fetch(`${BASE_URL}/api/classify`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ imageBase64 }),
      signal: AbortSignal.timeout(90_000),
    });

    if (response.status === 429) {
      console.warn(`429 on ${file}, waiting 65s (attempt ${attempt}/3)`);
      await sleep(65_000);
      continue;
    }

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} for ${file}`);
    }

    return response.json();
  }

  throw new Error(`rate limited three times for ${file}`);
}

async function classifyWithRetry(file) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const result = await classify(file);
    if (result.source !== 'fallback') return result;
    if (attempt < 3) {
      console.warn(`fallback on ${file}, retrying in 5s (attempt ${attempt}/3)`);
      await sleep(5_000);
    }
  }
  return classify(file);
}

const results = [];
for (const [index, row] of targets.entries()) {
  const label = `${index + 1}/${targets.length} ${row.file}`;
  try {
    const result = await classifyWithRetry(row.file);
    const correct = result.predicted_class === row.actual;
    results.push({
      file: row.file,
      actual: row.actual,
      predicted: result.predicted_class,
      confidence: result.confidence,
      source: result.source,
      correct,
    });
    console.log(`${label} -> ${result.predicted_class} (${result.source}) ${correct ? 'ok' : 'MISS'}`);
  } catch (error) {
    results.push({ file: row.file, actual: row.actual, error: String(error) });
    console.error(`${label} -> ERROR ${error}`);
  }

  if (index < targets.length - 1) await sleep(DELAY_MS);
}

const evaluated = results.filter((result) => !result.error);
const modelResults = evaluated.filter((result) => result.source === 'gemini');
const fallbacks = evaluated.filter((result) => result.source === 'fallback');
const correct = modelResults.filter((result) => result.correct);

const confusion = Object.fromEntries(CLASSES.map((actual) => [actual, {}]));
const perClass = Object.fromEntries(
  CLASSES.map((name) => [name, { total: 0, correct: 0, recall: null }])
);

for (const result of modelResults) {
  confusion[result.actual][result.predicted] = (confusion[result.actual][result.predicted] ?? 0) + 1;
  perClass[result.actual].total++;
  if (result.correct) perClass[result.actual].correct++;
}

for (const name of CLASSES) {
  const entry = perClass[name];
  entry.recall = entry.total > 0 ? entry.correct / entry.total : null;
}

const summary = {
  generatedAt: new Date().toISOString(),
  baseUrl: BASE_URL,
  dataset: {
    total: rows.length,
    checked: checked.length,
    rejected: rejected.length,
    evaluated: evaluated.length,
    errors: results.length - evaluated.length,
  },
  fallbacks: fallbacks.length,
  modelEvaluated: modelResults.length,
  modelAccuracy: modelResults.length > 0 ? correct.length / modelResults.length : null,
  overallAccuracy: evaluated.length > 0 ? evaluated.filter((r) => r.correct).length / evaluated.length : null,
  perClass,
  confusion,
  rejectedFiles: rejected.map((row) => ({ file: row.file, actual: row.actual })),
  results,
};

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, `${JSON.stringify(summary, null, 2)}\n`);

console.log(`\nmodel accuracy ${correct.length}/${modelResults.length} (${fallbacks.length} fallback excluded)`);
console.log(`confusion matrix -> ${OUT}`);
