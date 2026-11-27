# Website Sekolah Kristen Tugu Bhakti + Dashboard Admin (Supabase)

`index.html` tampil persis seperti sebelumnya. Bedanya, isinya kini dibaca dari database dan bisa diubah lewat `admin.html`.
Jika database belum tersambung, `index.html` tetap tampil dengan data contoh bawaannya.

| File | Fungsi |
|---|---|
| `index.html` | Website pengunjung (desain, struktur, isi tidak diubah; hanya ditambah 3 pemanggil skrip) |
| `admin.html` + `css/admin.css` + `js/admin.js` | Dashboard admin (login email + sandi, tambah/ubah/hapus/urutkan isi, riwayat tanya AI) |
| `js/app.js` | Memuat data dari database ke `index.html` |
| `js/schema.js` | Pemetaan data `index.html` <-> tabel database (dipakai app.js dan admin.js) |
| `js/config.js` | URL dan key Supabase |
| `supabase/schema.sql` | Tabel, aturan keamanan (RLS), dan isi awal sama dengan data di `index.html` |
| `supabase/functions/ask-ai/index.ts` | Opsional: jawaban AI untuk chatbox |

## Pasang
1. **Database**: Supabase > SQL Editor > tempel isi `supabase/schema.sql` > Run.
2. **Akun admin**: Authentication > Users > Add user (centang Auto confirm), matikan *Allow new users to sign up*. Lalu di SQL Editor:
   `insert into public.admins (user_id) select id from auth.users where email = 'email-anda@contoh.com';`
3. **Sambungkan**: isi `SUPABASE_URL` dan `SUPABASE_ANON_KEY` di `js/config.js` (sudah berisi nilai dari proyek Anda).
4. **Unggah** seluruh folder ke Netlify/Vercel/Cloudflare Pages/GitHub Pages. Lokal: `python3 -m http.server 8000`, buka `/admin.html`. Alamat lama `index.html#admin` otomatis diarahkan ke `admin.html`.
5. **AI (opsional)**: `supabase secrets set ANTHROPIC_API_KEY=sk-ant-...` lalu `supabase functions deploy ask-ai --no-verify-jwt`. Setelah itu isi `CHAT_WEBHOOK` di `js/config.js` dengan `<SUPABASE_URL>/functions/v1/ask-ai`. Kosong = chatbox memakai jawaban otomatis dari data situs.

## Foto galeri
Di dashboard menu **Galeri**, pilih foto lewat tombol unggah (otomatis diperkecil, disimpan di Supabase Storage bucket `media`). Kotak tanpa foto tetap tampil sebagai kotak warna seperti semula. Jika `schema.sql` sudah pernah dijalankan, jalankan ulang versi ini (data lama tidak hilang).

## Tabel
`profil` (1 baris: identitas, sambutan, visi, ketua yayasan, jadwal dan biaya PPDB), `sejarah`, `misi`, `struktur_wakil`, `fasilitas`, `program`, `kegiatan`, `prestasi`, `ppdb_syarat`, `ppdb_alur`, `galeri` (judul + foto; warna lama jadi cadangan jika foto belum diunggah) (daftar dengan kolom `sort_order`), serta `admins` dan `chat_logs`.
