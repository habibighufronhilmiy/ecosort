import { createClient } from '@supabase/supabase-js';

const base = process.env.SMOKE_BASE_URL || 'http://localhost:3000';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  console.error('Missing Supabase env');
  process.exit(1);
}

const supabase = createClient(url, anonKey);

async function main() {
  const { data: auth, error: authErr } = await supabase.auth.signInAnonymously();
  if (authErr) throw authErr;
  const token = (await supabase.auth.getSession()).data.session?.access_token;
  if (!token) throw new Error('No session token');

  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  // drop points
  const dp = await fetch(`${base}/api/drop-points`);
  console.log('GET /api/drop-points:', dp.status, (await dp.json()).items?.length);

  // classify (1x1 png)
  const tiny = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO7+X3oAAAAASUVORK5CYII=';
  const cl = await fetch(`${base}/api/classify`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ imageBase64: tiny }),
  });
  console.log('POST /api/classify:', cl.status, await cl.json());

  // create scan
  const sc = await fetch(`${base}/api/scans`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ predicted_class: 'plastic', confidence: 0.9, final_class: 'plastic' }),
  });
  console.log('POST /api/scans:', sc.status, await sc.json());

  // list scans
  const ls = await fetch(`${base}/api/scans`, { headers });
  console.log('GET /api/scans:', ls.status, (await ls.json()).items?.length);

  console.log('SMOKE OK');
}

main().catch((e) => {
  console.error('SMOKE FAIL:', e.message || e);
  process.exit(1);
});