// Edge Function ask-ai: menjawab pertanyaan dari chatbox index.html memakai data terbaru di database.
// Secret: ANTHROPIC_API_KEY (opsional AI_MODEL). Menerima {message|chatInput, history}, membalas {output}.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const LISTS: [string, string, string[]][] = [
  ["sejarah", "Sejarah", ["tahun", "keterangan"]], ["misi", "Misi", ["isi"]], ["struktur_wakil", "Wakil kepala sekolah dan staf", ["jabatan", "nama"]],
  ["fasilitas", "Fasilitas", ["nama", "deskripsi"]], ["program", "Program pendidikan", ["nama", "deskripsi"]], ["kegiatan", "Kegiatan", ["judul", "waktu", "deskripsi"]],
  ["prestasi", "Prestasi", ["tahun", "judul", "keterangan"]], ["ppdb_syarat", "Persyaratan pendaftaran", ["isi"]], ["ppdb_alur", "Alur pendaftaran", ["isi"]],
];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Gunakan POST." }, 405);
  try {
    const b = await req.json();
    const q = String(b.message ?? b.chatInput ?? b.question ?? "").trim().slice(0, 800);
    if (!q) return json({ error: "Pertanyaan kosong." }, 400);
    const key = Deno.env.get("ANTHROPIC_API_KEY");
    if (!key) return json({ error: "ANTHROPIC_API_KEY belum diatur." }, 500);

    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const [p, ...ls] = await Promise.all([sb.from("profil").select("*").eq("id", 1).single(), ...LISTS.map(([t]) => sb.from(t).select("*").order("sort_order"))]);
    const err = p.error || ls.find((x) => x.error)?.error;
    if (err) throw new Error(err.message);
    const s = p.data as Record<string, string>;
    const lines = [["Nama sekolah", s.nama], ["Yayasan", s.yayasan], ["Alamat", s.alamat], ["Telepon", s.telp], ["Email", s.email], ["Jam layanan", s.jam], ["Kepala sekolah", s.kepsek],
      ["Ketua yayasan", s.ketua], ["Sambutan", s.sambutan], ["Visi", s.visi], ["Jadwal pendaftaran", s.ppdb_jadwal], ["Biaya pendaftaran", s.ppdb_biaya]].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
    LISTS.forEach(([, title, cols], i) => {
      const rows = ls[i].data!.map((r: any) => cols.map((c) => r[c]).filter(Boolean).join(" | ")).filter(Boolean);
      if (rows.length) lines.push(`\n## ${title}`, ...rows.map((r: string) => "- " + r));
    });

    const system = `Kamu asisten ramah di website ${s.nama}. Jawab pertanyaan pengunjung (biasanya calon orang tua murid) hanya berdasarkan informasi di bawah.
- Bahasa Indonesia yang ramah, jelas, singkat, tanpa format markdown berat.
- Jika informasinya tidak ada, katakan belum tersedia di website dan arahkan ke tata usaha (telepon/email di bawah). Jangan mengarang angka, tanggal, biaya, atau nama.
=== INFORMASI SEKOLAH ===\n${lines.join("\n")}\n=== AKHIR ===`;

    const msgs = (Array.isArray(b.history) ? b.history : []).slice(-6)
      .filter((m: any) => ["user", "assistant"].includes(m?.role) && typeof m.content === "string" && m.content.trim())
      .map((m: any) => ({ role: m.role, content: m.content.slice(0, 1500) }));
    while (msgs.length && msgs[0].role !== "user") msgs.shift();
    msgs.push({ role: "user", content: q });

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST", headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: Deno.env.get("AI_MODEL") || "claude-sonnet-5-5", max_tokens: 600, system, messages: msgs }),
    });
    const d = await res.json();
    if (!res.ok) return json({ error: d?.error?.message || "AI gagal merespons." }, 502);
    const output = (d.content ?? []).filter((c: any) => c.type === "text").map((c: any) => c.text).join("\n").trim();
    await sb.from("chat_logs").insert({ question: q, answer: output });
    return json({ output });
  } catch (e) { return json({ error: (e as Error).message || "Terjadi kesalahan." }, 500); }
});
