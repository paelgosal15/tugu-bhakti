// Memuat data dari database ke objek D milik index.html, lalu menggambar ulang halaman.
// Jika database belum tersambung, index.html tetap tampil dengan data bawaannya.
const C = window.APP_CONFIG || {}, { profil, lists } = window.TB;
const sp = (o, p, v) => { const a = p.split("."), k = a.pop(); a.reduce((x, y) => x[y], o)[k] = v; };
const toAdmin = () => { if (location.hash === "#admin") location.replace("admin.html"); };
// Galeri: tampilkan foto jika sudah diunggah lewat dashboard; yang belum punya foto tetap memakai kotak warna bawaan.
const g0 = R.galeri.r, cssu = (u) => String(u).replace(/["'()\\\s]/g, encodeURIComponent);
R.galeri.r = () => D.galeri.some((x) => /^https?:\/\//.test(x[3] || "")) ? pg("Galeri", "Suasana belajar dan kegiatan di sekolah",
  `<div class="gal">${D.galeri.map((x) => `<div style="--c1:${x[1]};--c2:${x[2]}${/^https?:\/\//.test(x[3] || "") ? `;background:linear-gradient(0deg,rgba(0,0,0,.6),rgba(0,0,0,0) 55%),url(${cssu(x[3])}) center/cover` : ""}" role="img" aria-label="${esc(x[0])}">${esc(x[0])}</div>`).join("")}</div>${D.galeri.some((x) => !x[3]) ? `<p style="margin-top:14px;color:var(--mut)">Foto asli sekolah akan menggantikan kotak warna ini.</p>` : ""}`) : g0();

async function load() {
  if (!C.SUPABASE_URL || !C.SUPABASE_ANON_KEY) return;
  toAdmin(); addEventListener("hashchange", toAdmin);
  const get = (t) => fetch(`${C.SUPABASE_URL}/rest/v1/${t}`, { headers: { apikey: C.SUPABASE_ANON_KEY } })
    .then((r) => { if (!r.ok) throw new Error(t + " " + r.status); return r.json(); });
  try {
    const [p, ...ls] = await Promise.all([get("profil?select=*&id=eq.1"), ...lists.map((l) => get(`${l.t}?select=*&order=sort_order,id`))]);
    if (!p[0]) throw new Error("tabel profil masih kosong");
    Object.entries(profil).forEach(([c, path]) => sp(D, path, p[0][c] ?? ""));
    D.struktur.kepsek = D.kepsek;
    lists.forEach((l, i) => sp(D, l.p, ls[i].map((r) => (l.s ? r[l.c[0]] : l.c.map((c) => r[c])))));
    const y = scrollY; go(); scrollTo(0, y);
  } catch (e) { console.warn("Data dari database belum bisa dimuat, memakai data bawaan di index.html.", e); }
}
load();
