import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm";
const C = window.APP_CONFIG, { lists } = window.TB, $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const sb = createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);
// Label tampilan. Akhiran ":a" = kolom teks panjang, ":c" = pilihan warna. Daftar: [judul, ...label kolom]
const UNITS = window.TB.units;
const FL = { nama: "Nama (mis. TK Tugu Bhakti)", yayasan: "Naungan (yayasan)", jenjang: "Jenjang", npsn: "NPSN", status: "Status (mis. Swasta)", akreditasi: "Akreditasi (mis. A, B)", npyp: "NPYP", tahun_berdiri: "Tahun berdiri / mulai beroperasi", sk_izin: "Dasar izin (nomor SK)", luas_tanah: "Luas tanah (mis. 500 m²)", alamat: "Alamat:a", telp: "Telepon", email: "Email", website: "Website (https://...)", jam: "Jam layanan", kepsek: "Kepala sekolah", ketua: "Ketua yayasan", sambutan: "Sambutan:a", deskripsi: "Deskripsi / profil singkat:a", visi: "Visi:a", ppdb_jadwal: "Jadwal pendaftaran:a", ppdb_biaya: "Biaya:a" };
const LB = { sejarah: ["Tonggak sejarah", "Tahun", "Keterangan:a"], misi: ["Misi", "Isi misi:a"], struktur_wakil: ["Wakil kepala sekolah & staf", "Jabatan", "Nama"], fasilitas: ["Daftar fasilitas", "Nama fasilitas", "Deskripsi:a"], program: ["Daftar program", "Nama program", "Deskripsi:a"], kegiatan: ["Daftar kegiatan", "Judul", "Deskripsi:a", "Waktu (mis. Juli 2026)"], prestasi: ["Daftar prestasi", "Tahun", "Prestasi", "Keterangan:a"], ppdb_syarat: ["Persyaratan", "Syarat"], ppdb_alur: ["Alur pendaftaran", "Langkah:a"], galeri: ["Foto galeri", "Judul", null, null, "Foto:i"] };
const YAY = ["nama", "deskripsi", "alamat", "telp", "email", "website", "jam", "ketua", "sambutan"];
const UNI = ["nama", "jenjang", "npsn", "status", "akreditasi", "yayasan", "npyp", "tahun_berdiri", "sk_izin", "luas_tanah", "alamat", "telp", "email", "website", "jam", "deskripsi"];
const MENU = [   // u: 1 = hanya untuk unit sekolah (TK/SD/SMP); y: 1 = hanya untuk yayasan
  { id: "umum", t: "Identitas & Profil", f: (u) => (u === "yayasan" ? YAY : UNI) },
  { id: "sejarah", t: "Sejarah", L: ["sejarah"], u: 1 },
  { id: "visi", t: "Visi & Misi", f: ["visi"], L: ["misi"], y: 1 },
  { id: "struktur", t: "Struktur Organisasi", f: ["kepsek"], L: ["struktur_wakil"], u: 1 },
  { id: "fasilitas", t: "Fasilitas", L: ["fasilitas"], u: 1 },
  { id: "program", t: "Program Pendidikan", L: ["program"], u: 1 },
  { id: "kegiatan", t: "Kegiatan", L: ["kegiatan"], u: 1 },
  { id: "prestasi", t: "Prestasi", L: ["prestasi"], u: 1 },
  { id: "ppdb", t: "Penerimaan (PPDB)", f: ["ppdb_jadwal", "ppdb_biaya"], L: ["ppdb_syarat", "ppdb_alur"], u: 1 },
  { id: "galeri", t: "Galeri", L: ["galeri"], u: 1 },
  { id: "log", t: "Riwayat Tanya AI" },
];
let cur = "umum", unit = "yayasan", P = {}, R = {};
const toast = (t) => { const e = $("#toast"); e.textContent = t; e.className = "on"; setTimeout(() => (e.className = ""), 1600); };
const must = (r) => { if (r.error) { alert("Gagal: " + r.error.message); throw r.error; } return r; };
const fld = (l, v, at, col) => { if (!l) return ""; const [n, t] = l.split(":");
  if (t === "i") return `<div><strong>${n}</strong><br>${v ? `<img class="thumb" src="${esc(v)}" alt=""><br>` : ""}<input type="file" accept="image/*" data-up="${col}">${v ? ` <button class="b" data-a="rmimg">Hapus foto</button>` : ""}</div>`;
  return `<label>${n}` + (t === "a" ? `<textarea ${at}>${esc(v)}</textarea>` : `<input ${t === "c" ? 'type="color" ' : ""}value="${esc(v)}" ${at}>`) + "</label>"; };

// ---------- Login ----------
async function enter() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) { $("#login").hidden = false; $("#app").hidden = true; return; }
  const { data } = await sb.from("admins").select("user_id");
  if (!data?.length) { await sb.auth.signOut(); $("#le").textContent = "Akun ini belum terdaftar sebagai admin."; $("#login").hidden = false; $("#app").hidden = true; return; }
  $("#login").hidden = true; $("#app").hidden = false; go(cur);
}
$("#lf").onsubmit = async (e) => {
  e.preventDefault(); $("#le").textContent = "";
  const { error } = await sb.auth.signInWithPassword({ email: $("#em").value.trim(), password: $("#pw").value });
  if (error) $("#le").textContent = /invalid login/i.test(error.message) ? "Email atau kata sandi salah." : "Gagal masuk: " + error.message; else enter();
};
$("#out").onclick = async () => { await sb.auth.signOut(); location.reload(); };

// ---------- Halaman ----------
async function go(id) {
  const ms = MENU.filter((x) => (unit === "yayasan" ? !x.u : !x.y)), m = ms.find((x) => x.id === id) || ms[0]; cur = m.id;
  $("#side").innerHTML = `<label>Yang diisi<select id="un">${UNITS.map(([k, n]) => `<option value="${k}"${k === unit ? " selected" : ""}>${n}</option>`).join("")}</select></label>` + ms.map((x) => `<button data-m="${x.id}" class="${x.id === cur ? "on" : ""}">${x.t}</button>`).join("");
  if (cur === "log") return viewLog();
  let r = must(await sb.from("profil").select("*").eq("unit", unit)).data[0];
  if (!r) { must(await sb.from("profil").insert({ unit })); r = {}; }
  P = r;
  const f = typeof m.f === "function" ? m.f(unit) : m.f, un = UNITS.find((x) => x[0] === unit)[1];
  let h = `<h2>${m.t} · ${un}</h2><p class="muted">Perubahan tersimpan otomatis dan langsung tampil di website.</p>`;
  if (f) h += `<div class="card">${f.map((k) => fld(FL[k], P[k], `data-col="${k}"`)).join("")}</div>`;
  for (const t of m.L || []) {
    const [jd, ...cl] = LB[t], L = lists.find((x) => x.t === t);
    R[t] = must(await sb.from(t).select("*").eq("unit", unit).order("sort_order").order("id")).data;
    h += `<h3>${jd} (${R[t].length})</h3>` + R[t].map((r) => `<div class="card" data-t="${t}" data-id="${r.id}">${L.c.map((c, i) => fld(cl[i], r[c], `data-col="${c}"`, c)).join("")}<div class="acts"><button class="b" data-a="up">↑ Naik</button><button class="b" data-a="dn">↓ Turun</button><button class="b d" data-a="del">Hapus</button></div></div>`).join("") + `<button class="b p" data-a="add" data-t="${t}">+ Tambah</button>`;
  }
  $("#view").innerHTML = h;
}
async function viewLog() {
  const d = must(await sb.from("chat_logs").select("*").order("created_at", { ascending: false }).limit(100)).data;
  $("#view").innerHTML = `<h2>Riwayat Tanya AI</h2><div class="card"><p class="muted">Pertanyaan pengunjung ke asisten AI. Berguna untuk tahu informasi apa yang masih kurang di website.</p>${d.length ? d.map((l) => `<div class="log" data-l="${l.id}"><strong>${esc(l.question)}</strong><p>${esc(l.answer)}</p><span class="muted">${new Date(l.created_at).toLocaleString("id-ID")}</span> <button class="b d" data-a="ldel">Hapus</button></div>`).join("") : "<p>Belum ada pertanyaan.</p>"}</div>`;
}

// ---------- Aksi ----------
$("#side").onclick = (e) => e.target.dataset.m && go(e.target.dataset.m);
$("#side").onchange = (e) => { if (e.target.id === "un") { unit = e.target.value; go(cur); } };
// Perkecil foto (maks 1600px, JPEG) sebelum diunggah agar ringan
const shrink = (f) => new Promise((ok) => { const im = new Image(); im.onload = () => { const k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = im.width * k; c.height = im.height * k; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); c.toBlob((b) => ok(b || f), "image/jpeg", 0.85); }; im.onerror = () => ok(f); im.src = URL.createObjectURL(f); });
async function upload(f) {
  toast("Mengunggah…"); const b = await shrink(f), path = `galeri/${Date.now()}.${b.type === "image/jpeg" ? "jpg" : f.name.split(".").pop().replace(/\W/g, "")}`;
  must(await sb.storage.from("media").upload(path, b, { contentType: b.type })); return sb.storage.from("media").getPublicUrl(path).data.publicUrl;
}
$("#view").onchange = async (e) => {   // simpan otomatis saat kolom selesai diubah
  const t = e.target, f = t.files?.[0];
  if (t.dataset.up) { if (!f) return; const c = t.closest("[data-id]"); must(await sb.from(c.dataset.t).update({ [t.dataset.up]: await upload(f) }).eq("id", +c.dataset.id)); toast("Foto tersimpan"); return go(cur); }
  const col = t.dataset.col; if (!col) return;
  const card = t.closest("[data-id]");
  must(card ? await sb.from(card.dataset.t).update({ [col]: t.value }).eq("id", +card.dataset.id) : await sb.from("profil").update({ [col]: t.value }).eq("unit", unit));
  toast("Tersimpan");
};
$("#view").onclick = async (e) => {
  const b = e.target.closest("[data-a]"); if (!b) return;
  const a = b.dataset.a, card = b.closest("[data-id]"), t = card?.dataset.t || b.dataset.t;
  if (a === "ldel") { must(await sb.from("chat_logs").delete().eq("id", +b.closest("[data-l]").dataset.l)); return viewLog(); }
  if (a === "add") {
    const L = lists.find((x) => x.t === t), r = R[t], row = { unit, sort_order: (r.length ? Math.max(...r.map((x) => x.sort_order)) : 0) + 1 };
    L.c.forEach((c, i) => (row[c] = c.startsWith("warna") ? ["#274690", "#14213d"][i - 1] : ""));
    must(await sb.from(t).insert(row)); await go(cur);
    const x = [...$("#view").querySelectorAll(`[data-t="${t}"]`)].pop(); x?.querySelector("input,textarea")?.focus(); return;
  }
  const id = +card.dataset.id;
  if (a === "rmimg") { must(await sb.from(t).update({ gambar: "" }).eq("id", +card.dataset.id)); return go(cur); }
  if (a === "del") { if (!confirm("Hapus item ini?")) return; must(await sb.from(t).delete().eq("id", id)); return go(cur); }
  const ids = R[t].map((x) => x.id), i = ids.indexOf(id), j = i + (a === "up" ? -1 : 1);
  if (j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];
  await Promise.all(ids.map((x, k) => sb.from(t).update({ sort_order: k }).eq("id", x)));
  go(cur);
};
enter();
