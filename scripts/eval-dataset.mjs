// Evaluate the curated dataset against the classify API and write a confusion matrix.
//
// Usage:
//   node scripts/eval-dataset.mjs
//   node scripts/eval-dataset.mjs --base-url http://localhost:3000 --delay 3300
//   node scripts/eval-dataset.mjs --limit 2 --out .tmp/eval-smoke.json
//   node scripts/eval-dataset.mjs --manifest data/dataset/field-manifest.csv
//
// Only manifest rows with status "checked" are evaluated. The API is rate
// limited to 20 requests per minute per IP, so the default delay stays under it.
//
// The field manifest adds a `case` column (single | mixed | not-waste). Photos
// whose expected label is "unknown" (mixed piles, non-waste scenes) cannot be
// scored per class: for them only the rejection behaviour (predicted unknown /
// low confidence / fallback) is reported, never a confusion matrix cell.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

const ROOT = process.cwd();
const DATASET_DIR = join(ROOT, 'data', 'dataset');

const args = process.argv.slice(2);
function argValue(name, fallback) {
  const index = args.indexOf(name);
  return index === -1 ? fallback : args[index + 1];
}

const MANIFEST_PATH = argValue('--manifest', join('data', 'dataset', 'manifest.csv'));
const MANIFEST = join(ROOT, MANIFEST_PATH);

const BASE_URL = argValue('--base-url', 'https://ecosort-taupe.vercel.app').replace(/\/$/, '');
const DELAY_MS = Number(argValue('--delay', '3300'));
const LIMIT = Number(argValue('--limit', '0'));
const DRY_RUN = args.includes('--dry-run');
const today = new Date().toISOString().slice(0, 10);
const OUT = argValue('--out', join('data', 'dataset', `eval-${today}.json`));

const CLASSES = ['organic', 'plastic', 'paper', 'metal', 'glass', 'hazardous'];

// Mirrors MIN_SCAN_CONFIDENCE in src/lib/waste-classes.ts: the API refuses to
// save or award points below this confidence, so a low-confidence guess counts
// as a rejection for rows that must not be recognized.
const MIN_REJECT_CONFIDENCE = 0.35;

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

const document = readFileSync(MANIFEST, 'utf8')
  .split(/\r?\n/)
  .filter(Boolean)
  .map(parseCsvLine);

const header = document[0];
const column = (name, fallback) => {
  const index = header.indexOf(name);
  return index === -1 ? fallback : index;
};

// The Commons manifest is class,file,status,.... The field manifest is
// case,expected,file,status,... so "actual class" comes from a different column.
const CASE_COLUMN = column('case', -1);
const EXPECTED_COLUMN = column('expected', column('class', 0));
const FILE_COLUMN = column('file', 1);
const STATUS_COLUMN = column('status', 2);

const rows = document.slice(1).map((fields) => ({
  case: CASE_COLUMN === -1 ? 'single' : fields[CASE_COLUMN],
  actual: fields[EXPECTED_COLUMN],
  file: fields[FILE_COLUMN],
  status: fields[STATUS_COLUMN],
}));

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
  if (DRY_RUN) {
    console.log(`${label} case=${row.case} expected=${row.actual} (skipped, --dry-run)`);
    continue;
  }
  try {
    const result = await classifyWithRetry(row.file);
    // Rows expecting "unknown" (non-waste scenes, mixed piles) have no single
    // ground-truth class, so they are scored on rejection only.
    const expectsRejection = row.actual === 'unknown';
    const rejectedByModel =
      result.predicted_class === 'unknown' ||
      result.source === 'fallback' ||
      result.confidence < MIN_REJECT_CONFIDENCE;
    const correct = expectsRejection ? rejectedByModel : result.predicted_class === row.actual;
    results.push({
      case: row.case,
      file: row.file,
      actual: row.actual,
      predicted: result.predicted_class,
      confidence: result.confidence,
      source: result.source,
      saved: result.saved ?? null,
      pointsAwarded: result.points_awarded ?? null,
      correct,
    });
    const mark = expectsRejection ? (correct ? 'REJECTED' : 'LEAKED') : correct ? 'ok' : 'MISS';
    console.log(`${label} -> ${result.predicted_class} (${result.source}) ${mark}`);
  } catch (error) {
    results.push({ case: row.case, file: row.file, actual: row.actual, error: String(error) });
    console.error(`${label} -> ERROR ${error}`);
  }

  if (index < targets.length - 1) await sleep(DELAY_MS);
}

const evaluated = results.filter((result) => !result.error);
const modelResults = evaluated.filter((result) => result.source === 'gemini');
const fallbacks = evaluated.filter((result) => result.source === 'fallback');

// Rejection cases stay out of the confusion matrix: they have no predicted
// class to attribute, so counting them there would fabricate accuracy.
const rejectionResults = evaluated.filter((result) => result.actual === 'unknown');
const classResults = modelResults.filter((result) => result.actual !== 'unknown');
const correct = classResults.filter((result) => result.correct);

const rejection = {
  total: rejectionResults.length,
  rejected: rejectionResults.filter((result) => result.correct).length,
  leaked: rejectionResults.filter((result) => !result.correct).length,
  leakedFiles: rejectionResults
    .filter((result) => !result.correct)
    .map((result) => ({
      file: result.file,
      predicted: result.predicted,
      confidence: result.confidence,
      saved: result.saved,
      pointsAwarded: result.pointsAwarded,
    })),
};

const confusion = Object.fromEntries(CLASSES.map((actual) => [actual, {}]));
const perClass = Object.fromEntries(
  CLASSES.map((name) => [name, { total: 0, correct: 0, recall: null }])
);

for (const result of classResults) {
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
  manifest: MANIFEST_PATH,
  dataset: {
    total: rows.length,
    checked: checked.length,
    rejected: rejected.length,
    evaluated: evaluated.length,
    errors: results.length - evaluated.length,
  },
  fallbacks: fallbacks.length,
  modelEvaluated: classResults.length,
  modelAccuracy: classResults.length > 0 ? correct.length / classResults.length : null,
  overallAccuracy: classResults.length > 0 ? correct.length / classResults.length : null,
  rejection,
  perClass,
  confusion,
  rejectedFiles: rejected.map((row) => ({ file: row.file, actual: row.actual })),
  results,
};

if (DRY_RUN) {
  console.log('\n--dry-run: no request sent, no output written.');
  process.exit(0);
}

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, `${JSON.stringify(summary, null, 2)}\n`);

console.log(`\nmodel accuracy ${correct.length}/${classResults.length} (${fallbacks.length} fallback excluded)`);
if (rejection.total > 0) {
  console.log(
    `rejection ${rejection.rejected}/${rejection.total} (${rejection.leaked} leaked: predicted a class instead of unknown)`
  );
}
console.log(`confusion matrix -> ${OUT}`);
