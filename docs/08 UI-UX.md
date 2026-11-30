# 08 UI-UX

## Visual identity
- Font: Plus Jakarta Sans (opsional) / system sans.
- Warna utama: hijau (#16a34a) untuk aksi utama; abu untuk netral.
- Radius: rounded-xl (12px).
- Shadow: subtle (shadow-sm).

## Komponen (shadcn/ui)
- Button, Card, Input, Select, Dialog, Toast, Badge, Tabs.
- Base UI untuk komponen kompleks.

## Layout
- Mobile-first; max width 480px untuk scan; container 1200px desktop.
- Bottom nav (mobile): Scan, Map, History, Leaderboard.
- Top nav (desktop): logo + links.

## Halaman
- `/` landing: hero + CTA "Mulai Scan" + statistik.
- `/scan`: kamera/upload + preview + result card.
- `/history`: list scan.
- `/map`: peta + filter.
- `/leaderboard`: top 10.
- `/admin/drop-points`: tabel CRUD.
- `/tentang`: metodologi, sumber, kredit.

## States
- Loading: spinner + teks.
- Empty: ilustrasi + CTA.
- Error: toast + retry.

## Aksesibilitas
- Kontras ≥4.5:1.
- Focus visible.
- Alt text gambar.
- Touch target ≥44px.
## Daftar komponen (src/components)
- ui/button.tsx, card.tsx, input.tsx, select.tsx, dialog.tsx, toast.tsx, badge.tsx, tabs.tsx (shadcn)
- layout/top-nav.tsx, bottom-nav.tsx, footer.tsx
- result-card.tsx
- drop-point-map.tsx

## Daftar halaman (src/app/(site))
- page.tsx (landing)
- scan/page.tsx
- history/page.tsx
- map/page.tsx
- leaderboard/page.tsx
- admin/drop-points/page.tsx
- tentang/page.tsx
