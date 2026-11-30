// Memuat data dari Supabase ke objek U milik index.html (per unit: yayasan, tk, sd, smp), lalu menggambar ulang halaman.
const C = window.APP_CONFIG || {}, { lists } = window.TB;
async function load() {
  if (!C.SUPABASE_URL || !C.SUPABASE_ANON_KEY || /GANTI-DENGAN/.test(C.SUPABASE_URL)) { NOTE = "Pratinjau: situs belum tersambung ke database. Isi js/config.js dulu."; READY = true; return; }
  const get = (t) => fetch(`${C.SUPABASE_URL}/rest/v1/${t}`, { headers: { apikey: C.SUPABASE_ANON_KEY } })
    .then((r) => { if (!r.ok) throw new Error(t.split("?")[0] + " " + r.status); return r.json(); });
  try {
    const [p, ...ls] = await Promise.all([get("profil?select=*"), ...lists.map((l) => get(`${l.t}?select=*&order=sort_order,id`))]);
    p.forEach((r) => { if (U[r.unit]) Object.assign(U[r.unit], r); });
    lists.forEach((l, i) => ls[i].forEach((r) => { if (U[r.unit]) (U[r.unit][l.t] = U[r.unit][l.t] || []).push(r); }));
    if (!p.length) NOTE = "Data profil di database masih kosong. Jalankan supabase/schema.sql.";
  } catch (e) { NOTE = "Data belum bisa dimuat dari database. Pastikan schema.sql sudah dijalankan di project yang sama dengan js/config.js."; console.warn(e); }
  READY = true;
}
load().then(go);
