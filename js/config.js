// Isi dari Supabase > Project Settings > API. Anon/publishable key aman dipublikasikan (data dijaga RLS).
window.APP_CONFIG = {
  SUPABASE_URL: "https://hpouengdatcauqwmdrtc.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_OyKi4UfGo7SilLZeun0voA_sHjGyzc_",
  // Opsional: aktifkan jawaban AI di chatbox setelah Edge Function dipasang (lihat README), mis.
  // "https://hpouengdatcauqwmdrtc.supabase.co/functions/v1/ask-ai". Kosong = jawaban otomatis dari data situs.
  CHAT_WEBHOOK: ""
};
