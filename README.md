# Website Yayasan Pendidikan Kristen Tugu Bhakti (TK, SD, SMP) + Supabase

| File | Fungsi |
|---|---|
| `index.html` | Situs publik: beranda, profil yayasan, profil lengkap TK / SD / SMP, penerimaan, kontak, dan asisten tanya jawab |
| `admin.html` | Dashboard admin: pilih Yayasan / TK / SD / SMP, lalu isi semua data tanpa menyentuh database |
| `supabase/schema.sql` | Tabel, aturan keamanan, penyimpanan foto, dan data identitas awal ketiga sekolah |
| `supabase/functions/ask-ai` | (Opsional) Asisten AI yang menjawab dari data terbaru di database |

## Struktur data
Satu tabel `profil` dengan satu baris per unit (`yayasan`, `tk`, `sd`, `smp`), dan tabel daftar (sejarah, misi, struktur, fasilitas, program, kegiatan, prestasi, syarat dan alur PPDB, galeri) yang setiap barisnya punya kolom `unit`.

## Pasang
1. Buat project di supabase.com. Catat Project URL dan anon/publishable key (Project Settings > API) dan isi ke `js/config.js`. **URL dan kunci harus dari project yang sama dengan tempat `schema.sql` dijalankan.**
2. SQL Editor > tempel isi `supabase/schema.sql` > Run. Jika sebelumnya memakai skema lama (satu sekolah), data contoh lama dihapus dan diganti struktur per unit.
3. Authentication > Users > Add user (centang Auto Confirm). Lalu jadikan admin:
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'email-anda@contoh.com';
   ```
4. (Opsional) Asisten AI: `supabase secrets set ANTHROPIC_API_KEY=sk-ant-...` lalu `supabase functions deploy ask-ai --no-verify-jwt`. Isi `CHAT_WEBHOOK` di `js/config.js` dengan `https://<ref>.supabase.co/functions/v1/ask-ai`. Kosong = chat menjawab otomatis dari data situs.
5. Unggah folder ini ke Vercel / Netlify / GitHub Pages. Dashboard ada di `/admin.html`.

## Memakai dashboard
Pilih unit di kolom "Yang diisi", lalu menu: Identitas & Profil, Sejarah, Visi & Misi, Struktur, Fasilitas, Program, Kegiatan, Prestasi, Penerimaan, Galeri. Perubahan tersimpan otomatis. Bagian yang belum diisi tampil sebagai "Informasi ini sedang disiapkan".
