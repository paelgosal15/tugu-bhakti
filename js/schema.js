// Pemetaan objek data D di index.html <-> tabel database. Dipakai oleh app.js, admin.js, dan supabase/schema.sql.
window.TB = {
  // tabel "profil" (1 baris): kolom -> alamat field di D
  profil: { nama: "nama", yayasan: "yayasan", alamat: "alamat", telp: "telp", email: "email", jam: "jam", kepsek: "kepsek", sambutan: "sambutan", visi: "visi", ketua: "struktur.ketua", ppdb_jadwal: "ppdb.jadwal", ppdb_biaya: "ppdb.biaya" },
  // daftar: t = tabel, p = alamat di D, c = kolom, s = daftar teks biasa (1 kolom)
  lists: [
    { t: "sejarah", p: "sejarah", c: ["tahun", "keterangan"] },
    { t: "misi", p: "misi", c: ["isi"], s: 1 },
    { t: "struktur_wakil", p: "struktur.wakil", c: ["jabatan", "nama"] },
    { t: "fasilitas", p: "fasilitas", c: ["nama", "deskripsi"] },
    { t: "program", p: "program", c: ["nama", "deskripsi"] },
    { t: "kegiatan", p: "kegiatan", c: ["judul", "deskripsi", "waktu"] },
    { t: "prestasi", p: "prestasi", c: ["tahun", "judul", "keterangan"] },
    { t: "ppdb_syarat", p: "ppdb.syarat", c: ["isi"], s: 1 },
    { t: "ppdb_alur", p: "ppdb.alur", c: ["isi"], s: 1 },
    { t: "galeri", p: "galeri", c: ["judul", "warna1", "warna2", "gambar"] }
  ]
};
