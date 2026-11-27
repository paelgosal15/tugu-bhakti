import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm";
const C = window.APP_CONFIG, { lists } = window.TB, $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const sb = createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);
// Label tampilan. Akhiran ":a" = kolom teks panjang, ":c" = pilihan warna. Daftar: [judul, ...label kolom]
const FL = { nama: "Nama sekolah", yayasan: "Yayasan", alamat: "Alamat", telp: "Telepon", email: "Email", jam: "Jam layanan", kepsek: "Kepala sekolah", sambutan: "Sambutan kepala sekolah:a", visi: "Visi:a", ketua: "Ketua Yayasan", ppdb_jadwal: "Jadwal:a", ppdb_biaya: "Biaya:a" };
const LB = { sejarah: ["Tonggak sejarah", "Tahun", "Keterangan:a"], misi: ["Misi", "Isi misi:a"], struktur_wakil: ["Wakil kepala sekolah & staf", "Jabatan", "Nama"], fasilitas: ["Daftar fasilitas", "Nama fasilitas", "Deskripsi:a"], program: ["Daftar program", "Nama program", "Deskripsi:a"], kegiatan: ["Daftar kegiatan", "Judul", "Deskripsi:a", "Waktu (mis. Juli 2026)"], prestasi: ["Daftar prestasi", "Tahun", "Prestasi", "Keterangan:a"], ppdb_syarat: ["Persyaratan", "Syarat"], ppdb_alur: ["Alur pendaftaran", "Langkah:a"], galeri: ["Foto galeri", "Judul", null, null, "Foto:i"] };
const MENU = [
  { id: "umum", t: "Identitas & Sambutan", f: ["nama", "yayasan", "alamat", "telp", "email", "jam", "kepsek", "sambutan"] },
  { id: "sejarah", t: "Sejarah", L: ["sejarah"] },
  { id: "visi", t: "Visi & Misi", f: ["visi"], L: ["misi"] },
  { id: "struktur", t: "Struktur Organisasi", f: ["ketua"], L: ["struktur_wakil"] },
  { id: "fasilitas", t: "Fasilitas", L: ["fasilitas"] },
  { id: "program", t: "Program Pendidikan", L: ["program"] },
  { id: "kegiatan", t: "Kegiatan", L: ["kegiatan"] },
  { id: "prestasi", t: "Prestasi", L: ["prestasi"] },
  { id: "ppdb", t: "Penerimaan (PPDB)", f: ["ppdb_jadwal", "ppdb_biaya"], L: ["ppdb_syarat", "ppdb_alur"] },
  { id: "galeri", t: "Galeri", L: ["galeri"] },
  { id: "log", t: "Riwayat Tanya AI" },
];
let cur = "umum", P = {}, R = {};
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
  const { error } = await sb.auth.signInWithPassword({ email: $("#em").value, password: $("#pw").value });
  if (error) $("#le").textContent = "Email atau kata sandi salah."; else enter();
};
$("#out").onclick = async () => { await sb.auth.signOut(); location.reload(); };

// ---------- Halaman ----------
async function go(id) {
  cur = id; const m = MENU.find((x) => x.id === id);
  $("#side").innerHTML = MENU.map((x) => `<button data-m="${x.id}" class="${x.id === id ? "on" : ""}">${x.t}</button>`).join("");
  if (id === "log") return viewLog();
  P = must(await sb.from("profil").select("*").eq("id", 1)).data[0] || {};
  let h = `<h2>${m.t}</h2><p class="muted">Perubahan tersimpan otomatis dan langsung tampil di website.</p>`;
  if (m.f) h += `<div class="card">${m.f.map((k) => fld(FL[k], P[k], `data-col="${k}"`)).join("")}</div>`;
  for (const t of m.L || []) {
    const [jd, ...cl] = LB[t], L = lists.find((x) => x.t === t);
    R[t] = must(await sb.from(t).select("*").order("sort_order").order("id")).data;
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
  must(card ? await sb.from(card.dataset.t).update({ [col]: t.value }).eq("id", +card.dataset.id) : await sb.from("profil").update({ [col]: t.value }).eq("id", 1));
  toast("Tersimpan");
};
$("#view").onclick = async (e) => {
  const b = e.target.closest("[data-a]"); if (!b) return;
  const a = b.dataset.a, card = b.closest("[data-id]"), t = card?.dataset.t || b.dataset.t;
  if (a === "ldel") { must(await sb.from("chat_logs").delete().eq("id", +b.closest("[data-l]").dataset.l)); return viewLog(); }
  if (a === "add") {
    const L = lists.find((x) => x.t === t), r = R[t], row = { sort_order: (r.length ? Math.max(...r.map((x) => x.sort_order)) : 0) + 1 };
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
