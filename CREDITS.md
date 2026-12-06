# CREDITS

Aset pihak ketiga yang dipakai EcoSort AI. Wajib diperbarui di PR yang sama
saat menambah library/aset/AI assistant baru (`AGENTS.md` §6).

## Aset foto footer

- `public/images/footer-jakarta.webp` — ilustrasi skyline Jakarta (Monas, pepohonan, sungai) yang disediakan tim EcoSort AI, dibuat dengan Gemini image generation lalu dikompres ke WebP.

## AI coding assistant

- OpenCode (agent CLI) — dipakai untuk scaffolding dokumentasi, seed data, dan script dataset. Deklarasi untuk transparansi kompetisi.
- Antigravity AI Assistant — bantuan implementasi komponen UI, layout, animasi, dan pengujian unit frontend.

## Dataset evaluasi (`data/dataset/`)

60 foto uji (10 per kelas × 6 kelas) untuk mengukur akurasi klasifikasi di H5/H6.
52 lolos kurasi (`checked`), 8 ditolak (`rejected`) dengan alasan di
`data/dataset/README.md`; akurasi dihitung pada 52 foto itu (`docs/16`).
Semua berasal dari **Wikimedia Commons** dengan lisensi bebas, diunduh via
`scripts/fetch-dataset.mjs`. Gambar diperkecil ke 800px oleh script.

Ringkasan lisensi (60 file): CC BY-SA 4.0 (13) · CC BY-SA 3.0 (10) · CC BY-SA 2.0 (10) · CC0 (9) · Public domain (8) · CC BY 2.0 (7) · CC BY 4.0 (1) · CC BY 3.0 (1) · CC BY 2.5 (1)

Kredit per file wajib dipertahankan (CC BY / CC BY-SA). Jika dataset diganti,
hapus entri lama di bagian ini.

### Dataset lapangan (`data/dataset/field/`)

6 foto (2026-12-06) dari anggota tim, bukan Wikimedia Commons. Label dan catatan
per file ada di `data/dataset/field-manifest.csv`; aturan pakai ada di
`data/dataset/README.md`. Tidak ada lisensi pihak ketiga yang berlaku di sini,
tetapi dua foto memuat wajah dan plat nomor kendaraan
(`not-waste/01.jpeg`, `not-waste/02.jpeg`) — sudah disetujui pemilik foto untuk
diikutsertakan apa adanya, dan tidak boleh dipakai di materi promosi.

### organic — Organik

| File | Lisensi | Kredit | Sumber |
|---|---|---|---|
| `organic/01.jpg` | CC BY-SA 3.0 | Photo taken by Muu-karhu | [Commons](https://commons.wikimedia.org/wiki/File:Biodegradable_waste.jpg) |
| `organic/02.jpg` | CC BY-SA 3.0 | Con-struct | [Commons](https://commons.wikimedia.org/wiki/File:Not_avoidable_food_waste.jpg) |
| `organic/03.jpg` | CC BY 2.0 | SuSanA Secretariat | [Commons](https://commons.wikimedia.org/wiki/File:Compost_made_from_faeces_and_kitchen_waste_(2947143382).jpg) |
| `organic/04.jpg` | CC BY 2.0 | petrr | [Commons](https://commons.wikimedia.org/wiki/File:Household_food_trash_NY.jpg) |
| `organic/05.jpg` | CC BY 2.0 | Taz | [Commons](https://commons.wikimedia.org/wiki/File:GI_Market_food_waste.jpg) |
| `organic/06.jpg` | CC BY-SA 3.0 | Gardneraws | [Commons](https://commons.wikimedia.org/wiki/File:Centauri_-_Food_Waste_-_Lid_Opening.jpg) |
| `organic/07.jpg` | CC BY-SA 2.0 | Sean Aranda | [Commons](https://commons.wikimedia.org/wiki/File:Food_Waste_Fiasco_(15819007150).jpg) |
| `organic/08.jpg` | CC0 | Wormsandstuff | [Commons](https://commons.wikimedia.org/wiki/File:Consumer_Food_Waste.JPG) |
| `organic/09.jpg` | CC BY-SA 4.0 | Dgu163 | [Commons](https://commons.wikimedia.org/wiki/File:Food_waste_for_sewage_oil.jpg) |
| `organic/10.jpg` | Public domain | USEPA Environmental-Protection-Agency | [Commons](https://commons.wikimedia.org/wiki/File:In_Landfills,_Food_Waste_Contribute_To_Climate_Change_(3679111263).jpg) |

### plastic — Plastik

| File | Lisensi | Kredit | Sumber |
|---|---|---|---|
| `plastic/01.jpg` | CC BY 2.0 | Tony Webster from Portland, Oregon, United States | [Commons](https://commons.wikimedia.org/wiki/File:Plastic_Bottle_Waste_(7992933485).jpg) |
| `plastic/02.jpg` | CC BY 2.0 | Tony Webster from Portland, Oregon, United States | [Commons](https://commons.wikimedia.org/wiki/File:Plastic_Bottles_-_Waste_(7992944072).jpg) |
| `plastic/03.jpg` | CC BY-SA 4.0 | Lanrupacoco | [Commons](https://commons.wikimedia.org/wiki/File:Waste_Plastic_Bottles.jpg) |
| `plastic/04.jpg` | CC BY-SA 3.0 | H. Zell | [Commons](https://commons.wikimedia.org/wiki/File:Plastic_cap_collection_container_-_Los_Cancajos.jpg) |
| `plastic/05.jpg` | CC BY-SA 4.0 | Prabhatgarg | [Commons](https://commons.wikimedia.org/wiki/File:Plastic_Bottle_Waste_at_Pangong_Lake.jpg) |
| `plastic/06.jpg` | CC0 | Visviva | [Commons](https://commons.wikimedia.org/wiki/File:Divided_plastic_waste_container.jpg) |
| `plastic/07.jpg` | CC BY-SA 4.0 | Radulf del Maresme | [Commons](https://commons.wikimedia.org/wiki/File:Plastic_bottles_for_recycling.jpg) |
| `plastic/08.jpg` | CC BY-SA 4.0 | Alika113 | [Commons](https://commons.wikimedia.org/wiki/File:Scattered_plastic_waste_at_Linshanbi,_Taiwan_01.jpg) |
| `plastic/09.jpg` | CC BY-SA 4.0 | AhmadElq | [Commons](https://commons.wikimedia.org/wiki/File:Plastic_pollution,_Mangroves_forest,_Qatif,_2021_2.jpg) |
| `plastic/10.jpg` | CC BY-SA 4.0 | Capricorn94 | [Commons](https://commons.wikimedia.org/wiki/File:Plastic_bottles_landfill.jpg) |

### paper — Kertas

| File | Lisensi | Kredit | Sumber |
|---|---|---|---|
| `paper/01.jpg` | CC BY 2.5 | Michal Maňas | [Commons](https://commons.wikimedia.org/wiki/File:Paper_recycling_car_in_Olomouc.jpg) |
| `paper/02.jpg` | CC BY-SA 3.0 | Wutsje | [Commons](https://commons.wikimedia.org/wiki/File:20080826_Waste_Paper.jpg) |
| `paper/03.jpg` | Public domain | H005 | [Commons](https://commons.wikimedia.org/wiki/File:Paper_recycling_in_Ponte_a_Serraglio.JPG) |
| `paper/04.jpg` | CC BY-SA 2.0 | Wilson Adams | [Commons](https://commons.wikimedia.org/wiki/File:Waste_Paper_-_geograph.org.uk_-_322261.jpg) |
| `paper/05.jpg` | CC BY-SA 2.0 | Wilson Adams | [Commons](https://commons.wikimedia.org/wiki/File:Waste_Paper_-_geograph.org.uk_-_322348.jpg) |
| `paper/06.jpg` | CC BY-SA 2.0 | Bill Johnson | [Commons](https://commons.wikimedia.org/wiki/File:Waste_Paper_Depot,_Offenham_-_geograph.org.uk_-_748588.jpg) |
| `paper/07.jpg` | Public domain | Marc St. Gil | [Commons](https://commons.wikimedia.org/wiki/File:FOAMY_WHITE_WASTE_MATERIAL_IN_MILL_CREEK._WASTE_FROM_THE_CALCASIEU_PAPER_MILL_IN_ELIZABETH,_LA.,_DRAINS_INTO_THE..._-_NARA_-_546119.jpg) |
| `paper/08.jpg` | CC BY-SA 3.0 | Rohini | [Commons](https://commons.wikimedia.org/wiki/File:Waste_paper_art.JPG) |
| `paper/09.jpg` | CC BY-SA 3.0 | Cccefalon (CEphoto, Uwe Aranas). | [Commons](https://commons.wikimedia.org/wiki/File:Singapore_Waste-paper-collector-01.jpg) |
| `paper/10.jpg` | Public domain | Arthur Goss | [Commons](https://commons.wikimedia.org/wiki/File:Waste_paper_cabinet.jpg) |

### metal — Logam

| File | Lisensi | Kredit | Sumber |
|---|---|---|---|
| `metal/01.jpg` | CC BY 2.0 | Gilgongo | [Commons](https://commons.wikimedia.org/wiki/File:Recycling_boxes_of_Aluminum_cans_and_Foam_trays_and_Milk_cartons_in_Japan_2007.jpg) |
| `metal/02.jpg` | CC BY-SA 2.0 | Oxfordshire County Council, Anni Byard, 2012-11-19 14:20:58 | [Commons](https://commons.wikimedia.org/wiki/File:Modern_Metal_working_debris,_Metal_working_debris_(FindID_530758).jpg) |
| `metal/03.jpg` | CC BY-SA 4.0 | Radulf del Maresme | [Commons](https://commons.wikimedia.org/wiki/File:Cans_recycling.jpg) |
| `metal/04.jpg` | CC0 | Fumikas Sagisavas | [Commons](https://commons.wikimedia.org/wiki/File:Aluminum_shavings_waste.jpg) |
| `metal/05.jpg` | CC BY-SA 3.0 | Visitor7 | [Commons](https://commons.wikimedia.org/wiki/File:Scrap_Metal_(Eugene,_Oregon).jpg) |
| `metal/06.jpg` | Public domain | Ore.e Refineries | [Commons](https://commons.wikimedia.org/wiki/File:2013_e_visiting-scrap-metal-site-at-akaa-finland_ore-e-refineries_c-none_q_4416x3312_scrap-metal-recycle_img.JPG) |
| `metal/07.jpg` | CC0 | MarkBuckawicki | [Commons](https://commons.wikimedia.org/wiki/File:Scrap_Metal.JPG) |
| `metal/08.jpg` | CC BY-SA 2.0 | Gareth James | [Commons](https://commons.wikimedia.org/wiki/File:Scrap_metal_recycling_-_geograph.org.uk_-_2931357.jpg) |
| `metal/09.jpg` | CC BY-SA 2.0 | Tony Webster from Minneapolis, Minnesota | [Commons](https://commons.wikimedia.org/wiki/File:Pile_of_metal_at_Northern_Metal_Recycling,_North_Minneapolis_(29432654762).jpg) |
| `metal/10.jpg` | CC BY-SA 4.0 | Donald Trung | [Commons](https://commons.wikimedia.org/wiki/File:Scrap_metal_junk_yard,_Winschoten_(2017)_02.jpg) |

### glass — Kaca

| File | Lisensi | Kredit | Sumber |
|---|---|---|---|
| `glass/01.jpg` | CC BY-SA 2.0 | David Sands | [Commons](https://commons.wikimedia.org/wiki/File:Farewell_to_the_Bottle_Bank_at_Tring_Recycling_Centre_-_geograph.org.uk_-_1405745.jpg) |
| `glass/02.jpg` | Public domain | Bill Gillette | [Commons](https://commons.wikimedia.org/wiki/File:BEER_BOTTLES_READY_TO_BE_FED_INTO_CRUSHER._PART_OF_A_NEW_AND_MORE_EFFECTIVE_GLASS_RECYCLING_PROCESS._COORS_BREWERY..._-_NARA_-_543698.jpg) |
| `glass/03.jpg` | CC BY-SA 4.0 | Victor Grigas | [Commons](https://commons.wikimedia.org/wiki/File:Bottles_to_recycle.jpg) |
| `glass/04.jpg` | CC BY-SA 4.0 | Lamiot | [Commons](https://commons.wikimedia.org/wiki/File:Broken_glass_bottles_hazardous_waste_in_dispersed_quantities_ecotoxicological_question_01.JPG) |
| `glass/05.jpg` | CC BY-SA 2.0 | Robin Webster | [Commons](https://commons.wikimedia.org/wiki/File:Bottle_Bank,_Gosport_-_geograph.org.uk_-_6089986.jpg) |
| `glass/06.jpg` | CC BY-SA 4.0 | Ildar Sagdejev (Specious) | [Commons](https://commons.wikimedia.org/wiki/File:2008-03-09_Broken_glass_bottle.jpg) |
| `glass/07.jpg` | CC BY-SA 3.0 | kallerna | [Commons](https://commons.wikimedia.org/wiki/File:Broken_bottle.jpg) |
| `glass/08.jpg` | CC BY 2.0 | Skin - ubx from Glasgow | [Commons](https://commons.wikimedia.org/wiki/File:Debris,_Gerresheimer_Glass_Factory_(2011-10-03).jpg) |
| `glass/09.jpg` | CC BY 3.0 | Sardaka (talk) 07:57, 15 May 2013 (UTC) | [Commons](https://commons.wikimedia.org/wiki/File:(1)Myuna_Creek_broken_bottle.jpg) |
| `glass/10.jpg` | CC BY-SA 2.0 | Simon Law from Montréal, QC, Canada | [Commons](https://commons.wikimedia.org/wiki/File:Broken_bottle_(509091988).jpg) |

### hazardous — B3 (Bahan Berbahaya & Beracun)

| File | Lisensi | Kredit | Sumber |
|---|---|---|---|
| `hazardous/01.jpg` | CC BY 4.0 | W.carter | [Commons](https://commons.wikimedia.org/wiki/File:Motorcycle_batteries_at_a_recycling_station_in_Tuntorp,_Brastad_2.jpg) |
| `hazardous/02.jpg` | Public domain | AvWijk | [Commons](https://commons.wikimedia.org/wiki/File:Ewaste-pile.jpg) |
| `hazardous/03.jpg` | CC0 | Reconrabbit | [Commons](https://commons.wikimedia.org/wiki/File:Keyboards_and_mice_in_pile_of_ewaste.jpg) |
| `hazardous/04.jpg` | Public domain | Department of Defense. American Forces Information Service. Defense Visual Information Center. 1994 | [Commons](https://commons.wikimedia.org/wiki/File:Civilian_Technician_Bryan_Jones_from_Complete_Environmental_and_Remediation_Company_empties_paint_out_of_a_can_into_a_barrel_during_the_hazardous_waste_collection_drive_-_DPLA_-_3956aabc27e82bd760e3ec78ab98de4a.jpeg) |
| `hazardous/05.jpg` | CC BY-SA 3.0 | James Michael DuPont | [Commons](https://commons.wikimedia.org/wiki/File:Computer_Junk_next_to_Rex-Rotary_Vertriebs_GmbH_IMG_1412.JPG) |
| `hazardous/06.jpg` | CC BY-SA 4.0 | Paul Harrison | [Commons](https://commons.wikimedia.org/wiki/File:Computer_Recycling_Scrapyard_Ottawa_Canada_1996_enh.jpg) |
| `hazardous/07.jpg` | CC0 | Retired electrician | [Commons](https://commons.wikimedia.org/wiki/File:Revox_B215_-_e-waste_-_old_capacitors.jpg) |
| `hazardous/08.jpg` | CC0 | Syced | [Commons](https://commons.wikimedia.org/wiki/File:Electronic_junk_separation_in_view_of_recycling.jpg) |
| `hazardous/09.jpg` | CC0 | Racer009 | [Commons](https://commons.wikimedia.org/wiki/File:BROKEN_LAMP_FAVOR_230_40.JPG) |
| `hazardous/10.jpg` | CC0 | Racer009 | [Commons](https://commons.wikimedia.org/wiki/File:BROKEN_LAMP_FAVOR_230_40_LEFT.JPG) |

## Library

| Paket | Lisensi | Dipakai untuk |
|---|---|---|
| Next.js 16 | MIT | Framework aplikasi |
| React 19 | MIT | UI |
| Tailwind CSS 4 | MIT | Styling |
| Supabase JS | Apache-2.0 | Database & anonymous auth |
| Vercel AI SDK (`ai`, `@ai-sdk/google`) | Apache-2.0 | AI router Gemini (Flash Lite → Flash → fallback) |
| Zod | MIT | Validasi schema |
| Vitest | MIT | Unit test |
| Lucide React (`lucide-react`) | ISC | Ikon antarmuka |
| Motion (`motion`) | MIT | Animasi masuk, pop-up, dan interaksi UI |
| Canvas Confetti (`canvas-confetti`) | ISC | Efek petasan kertas warna-warni di papan peringkat |
| Leaflet (`leaflet`) | BSD-2-Clause | Peta interaktif drop point |
| STIX Two Text, Instrument Sans, Spline Sans Mono | SIL OFL (Google Fonts) | Tipografi antarmuka (`next/font/google`) |

## Aset lain

| Aset | Lisensi | Catatan |
|---|---|---|
| Kartu peta OpenStreetMap | ODbL (data) / tile usage policy | Peta drop point, attribution wajib di UI |
| Google Stitch | Referensi desain | Referensi arah visual editorial landing page |
| `public/images/hero-recyclables.jpg` | Aset internal proyek | Ilustrasi hero lokal untuk pratinjau klasifikasi |
