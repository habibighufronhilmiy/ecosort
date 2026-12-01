// Fetch the 50-photo eval dataset from Wikimedia Commons.
//
// Usage: node scripts/fetch-dataset.mjs [--dry-run]
//
// Why search and not categories: Commons categories are noisy ("Plastic bottles"
// contains honey bottles, "Electronic waste" contains benches). So each class has
// explicit search queries, and every candidate title must match the class'
// include pattern and must not match the global exclude pattern.
//
// Rules enforced:
// - only free licenses (CC0, CC BY, CC BY-SA, public domain)
// - only JPEG/PNG, at least 640px on the long edge
// - title must look like the class it is filed under
// - download 800px thumbnail, keep attribution in manifest.csv
//
// Re-running keeps downloaded files, so a short class can be retried alone.

import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const OUT_DIR = join(ROOT, 'data', 'dataset');
const MANIFEST = join(OUT_DIR, 'manifest.csv');
const DRY_RUN = process.argv.includes('--dry-run');
const UA = 'EcoSortHackathon/1.0 (educational dataset; https://github.com/radit69)';

const PER_CLASS = 10;

const CLASSES = {
  organic: {
    queries: ['food waste', 'vegetable scraps', 'compost heap', 'kitchen waste bin', 'fruit peels', 'spoiled food'],
    include: /\b(food|fruit|vegetable|kitchen|compost|peel|scrap|organic|biodegradable)\b/i,
  },
  plastic: {
    queries: ['plastic bottle waste', 'plastic bags litter', 'plastic cup waste', 'plastic packaging waste', 'PET bottles collection'],
    include: /\b(plastic|pet|bottle|bag|cup|packaging|straw|polyethylene)\b/i,
  },
  paper: {
    queries: ['waste paper', 'cardboard waste pile', 'paper recycling', 'old newspapers pile', 'shredded paper waste', 'cardboard recycling', 'paper scraps'],
    include: /\b(paper|cardboard|carton|newspaper|magazine|box|boxes)\b/i,
  },
  metal: {
    queries: ['aluminium can waste', 'tin can scrap', 'scrap metal recycling', 'steel cans', 'empty food cans'],
    include: /\b(can|cans|tin|aluminium|aluminum|metal|steel|scrap)\b/i,
  },
  glass: {
    queries: ['glass bottle waste', 'broken glass bottle', 'glass jars recycling', 'empty glass bottles', 'glass cullet'],
    include: /\b(glass|bottle|jar|bottles|jars|cullet)\b/i,
  },
  hazardous: {
    queries: [
      'used batteries waste',
      'electronic waste pile',
      'fluorescent lamp waste',
      'aerosol can waste',
      'paint can waste',
      'expired medicine',
      'battery recycling box',
      'discarded mobile phone',
      'broken light bulb',
      'waste electrical electronic equipment',
      'old computer monitor waste',
      'chemical waste container',
    ],
    include: /\b(batter|batteries|e-?waste|electronic|circuit|fluorescent|lamp|bulb|aerosol|paint|chemical|hazardous|toxical?|medicine|pharmaceutical|syringe|monitor|computer|phone|mobile|electrical|appliance)\b/i,
  },
};

// A title only counts if it also says it is waste, otherwise "Plastic Lily" and
// "Cardboard Boxes" (a photo of boxes in a shop) slip through on the material word.
const WASTE_WORD =
  /\b(waste|rubbish|litter|trash|garbage|scrap|recycling|recycle|recycled|discarded|dumped|dump|pile|collection|bin|bins|bank|refuse|pollution|landfill|debris|cullet|empty|broken|junk)\b/i;

// Anything matching this is not a photo of waste.
const EXCLUDE =
  /\b(logo|diagram|map|chart|graph|infographic|poster|sign|signage|placard|icon|symbol|clipart|drawing|painting|cartoon|screenshot|portrait|selfie|coat of arms|stamp|museum|antique|wellcome|panoramio|century|ancient|medieval|grave|monument|statue|memorial|bench|building|church|castle|robot|model|festival|sculpture|artwork|gdp|per capita|statistics|table|cat|cats|kitten|dog|bird|duck|mouse|rat|insect|lily|flower|garden|plant|tree|truck|lorry|vehicle|machine|baler|microscope|microscopy|electron|scanning|shack|shed|hut|warehouse|beach|river|street|automat|store|shop|advertisement|leaflet|brochure|war|soldier|bulletin)\b/i;

const ACCEPTED_LICENSE = ['cc0', 'cc by', 'cc-by', 'cc by-sa', 'cc-by-sa', 'public domain', 'pd'];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const stripHtml = (s) => (s ?? '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

const licenseOk = (name) => {
  const n = (name ?? '').toLowerCase().trim();
  return n.length > 0 && ACCEPTED_LICENSE.some((l) => n.startsWith(l));
};

async function searchFiles(query) {
  const params = new URLSearchParams({
    format: 'json',
    action: 'query',
    generator: 'search',
    gsrsearch: `${query} filetype:bitmap`,
    gsrnamespace: '6',
    gsrlimit: '50',
    prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata',
    iiurlwidth: '800',
  });
  const res = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`, {
    headers: { 'User-Agent': UA },
  });
  if (!res.ok) throw new Error(`Commons API ${res.status}`);
  const json = await res.json();
  return Object.values(json?.query?.pages ?? {});
}

async function candidates(cls) {
  const { queries, include } = CLASSES[cls];
  const out = [];
  for (const query of queries) {
    let pages;
    try {
      pages = await searchFiles(query);
    } catch (err) {
      console.warn(`! ${cls} "${query}": ${err.message}`);
      continue;
    }
    for (const page of pages) {
      const info = page.imageinfo?.[0];
      if (!info) continue;
      const title = page.title.replace(/^File:/, '');
      const meta = info.extmetadata ?? {};
      const license = meta.LicenseShortName?.value ?? '';
      const mime = info.mime ?? '';
      if (!/(jpeg|png)/.test(mime)) continue;
      if (!licenseOk(license)) continue;
      if (Math.max(info.width ?? 0, info.height ?? 0) < 640) continue;
      if (EXCLUDE.test(title)) continue;
      if (!include.test(title)) continue;
      if (!WASTE_WORD.test(title)) continue;
      out.push({
        title,
        url: info.thumburl ?? info.url,
        ext: mime === 'image/png' ? 'png' : 'jpg',
        license,
        author: stripHtml(meta.Artist?.value) || 'unknown',
        page: info.descriptionurl,
        categories: meta.Categories?.value ?? '',
      });
    }
    await sleep(250);
  }
  return out;
}

// Confirms the file is really about waste via its Commons categories.
function topicOk(file) {
  if (EXCLUDE.test(file.categories)) return false;
  return true;
}

// Cheap near-duplicate guard: photos from one upload series share most of their
// title words, and three of them in one class skew the eval.
const WEAK = new Set(['the', 'a', 'an', 'of', 'in', 'at', 'on', 'and', 'for', 'to', 'with', 'by', 'from']);
function titleKey(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3 && !WEAK.has(w))
    .slice(0, 4)
    .sort()
    .join(' ');
}
function tooSimilar(title, pickedTitles) {
  const key = titleKey(title);
  if (!key) return true;
  return pickedTitles.some((t) => titleKey(t) === key);
}

async function download(url, dest) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`download ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  writeFileSync(dest, buf);
  return buf.length;
}

const seen = new Set();
const manifest = ['class,file,status,source,license,author,page'];
const candidatesLog = ['class,file,status,title,license,page'];
let total = 0;

for (const cls of Object.keys(CLASSES)) {
  mkdirSync(join(OUT_DIR, cls), { recursive: true });
  const files = await candidates(cls);
  let picked = 0;
  const pickedTitles = [];

  for (const file of files) {
    if (picked >= PER_CLASS) break;
    if (seen.has(file.title)) continue;
    if (!topicOk(file)) continue;
    if (tooSimilar(file.title, pickedTitles)) continue;

    const name = `${String(picked + 1).padStart(2, '0')}.${file.ext}`;
    const row = [
      cls,
      `${cls}/${name}`,
      'collected',
      'wikimedia-commons',
      `"${file.license}"`,
      `"${file.author.replace(/"/g, "'")}"`,
      `"${file.page}"`,
    ].join(',');

    if (DRY_RUN) {
      console.log(`${cls}/${name}  ${file.title}  [${file.license}]`);
      seen.add(file.title);
      pickedTitles.push(file.title);
      picked++;
      manifest.push(row);
      candidatesLog.push(
        [cls, `${cls}/${name}`, 'selected', `"${file.title.replace(/"/g, "'")}"`, `"${file.license}"`, `"${file.page}"`].join(',')
      );
      continue;
    }

    const dest = join(OUT_DIR, cls, name);
    try {
      if (!existsSync(dest)) {
        const size = await download(file.url, dest);
        await sleep(120);
        console.log(`ok  ${cls}/${name}  ${(size / 1024).toFixed(0)}KB  ${file.title}`);
      } else {
        console.log(`--  ${cls}/${name} present`);
      }
    } catch (err) {
      console.warn(`! ${cls}/${name}: ${err.message}`);
      continue;
    }
    seen.add(file.title);
    pickedTitles.push(file.title);
    picked++;
    manifest.push(row);
  }

  total += picked;
  console.log(`${cls}: ${picked}/${PER_CLASS}`);

  // Alternates, for swapping out a file that looks wrong.
  const leftovers = files.filter((f) => !seen.has(f.title) && topicOk(f)).slice(0, 5);
  for (const f of leftovers) {
    candidatesLog.push(
      [cls, '', 'alternate', `"${f.title.replace(/"/g, "'")}"`, `"${f.license}"`, `"${f.page}"`].join(',')
    );
  }
}

writeFileSync(MANIFEST, manifest.join('\n') + '\n', 'utf8');
if (DRY_RUN) {
  writeFileSync(
    join(OUT_DIR, 'candidates.csv'),
    candidatesLog.join('\n') + '\n',
    'utf8'
  );
  console.log(`candidates -> ${join(OUT_DIR, 'candidates.csv')}`);
}
console.log(`\n${total}/50 files, manifest -> ${MANIFEST}`);
if (total < 50) process.exitCode = 1;