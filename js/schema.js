// Daftar unit, kolom profil, dan tabel daftar. Dipakai oleh app.js, admin.js, dan supabase/schema.sql.
window.TB = {
  units: [["yayasan", "Yayasan"], ["tk", "TK Tugu Bhakti"], ["sd", "SD Tugu Bhakti"], ["smp", "SMP Tugu Bhakti"]],
  // tabel daftar: t = tabel, c = kolom, s = daftar teks biasa (1 kolom). Setiap baris punya kolom "unit".
  lists: [
    { t: "sejarah", c: ["tahun", "keterangan"] },
    { t: "misi", c: ["isi"], s: 1 },
    { t: "struktur_wakil", c: ["jabatan", "nama"] },
    { t: "fasilitas", c: ["nama", "deskripsi"] },
    { t: "program", c: ["nama", "deskripsi"] },
    { t: "kegiatan", c: ["judul", "deskripsi", "waktu"] },
    { t: "prestasi", c: ["tahun", "judul", "keterangan"] },
    { t: "ppdb_syarat", c: ["isi"], s: 1 },
    { t: "ppdb_alur", c: ["isi"], s: 1 },
    { t: "galeri", c: ["judul", "warna1", "warna2", "gambar"] }
  ]
};
