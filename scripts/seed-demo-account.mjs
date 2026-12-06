// Prepare a browser-created anonymous profile for the live demo.
//
// Usage:
//   node --env-file=.env.local scripts/seed-demo-account.mjs --nickname DemoJuri --points 500
//   node --env-file=.env.local scripts/seed-demo-account.mjs --nickname DemoJuri --points 500 --reset-scans
//   node --env-file=.env.local scripts/seed-demo-account.mjs --nickname DemoJuri --points 500 --dry-run
//
// The profile must already exist: open the site, set the nickname in /profil,
// then run this script. It uses the service role key, so only run it locally.

import { createClient } from '@supabase/supabase-js';

const args = process.argv.slice(2);
function argValue(name, fallback) {
  const index = args.indexOf(name);
  return index === -1 ? fallback : args[index + 1];
}

const nickname = (argValue('--nickname', '') || '').trim();
const points = Number(argValue('--points', '500'));
const resetScans = args.includes('--reset-scans');
const dryRun = args.includes('--dry-run');

function fail(message) {
  console.error(`FAIL: ${message}`);
  process.exit(1);
}

if (!nickname) {
  fail('isi --nickname, contoh: --nickname DemoJuri');
}
if (!Number.isInteger(points) || points < 0 || points > 100_000) {
  fail('--points harus bilangan bulat 0..100000');
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) fail('butuh NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY');

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

const { data: profiles, error: profileError } = await supabase
  .from('profiles')
  .select('id, nickname, points')
  .ilike('nickname', nickname);

if (profileError) fail(profileError.message);
if (!profiles || profiles.length === 0) {
  fail(`profil "${nickname}" belum ada. Buka /profil di browser, isi nickname itu, lalu ulangi.`);
}
if (profiles.length > 1) {
  fail(`nickname "${nickname}" dipakai ${profiles.length} profil. Pakai nickname yang unik.`);
}

const profile = profiles[0];
const { count: scanCount } = await supabase
  .from('scans')
  .select('id', { count: 'exact', head: true })
  .eq('user_id', profile.id);

console.log(`profile   : ${profile.nickname} (${profile.id})`);
console.log(`points    : ${profile.points} -> ${points}`);
console.log(`scans     : ${scanCount ?? 0}${resetScans ? ' (akan dihapus)' : ''}`);
if (dryRun) {
  console.log('dry-run   : tidak ada perubahan ditulis');
  process.exit(0);
}

const { error: updateError } = await supabase
  .from('profiles')
  .update({ points })
  .eq('id', profile.id);
if (updateError) fail(updateError.message);

if (resetScans) {
  const { error: deleteError } = await supabase.from('scans').delete().eq('user_id', profile.id);
  if (deleteError) fail(deleteError.message);
}

console.log(`OK: ${profile.nickname} sekarang ${points} poin${resetScans ? ', riwayat scan dihapus' : ''}.`);
