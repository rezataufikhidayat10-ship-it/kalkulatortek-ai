<!-- ... existing code ... -->
        <div class="stat-box navy"><div class="stat-label">Volume Siap Kirim</div><div class="stat-val" id="tk-res-final">0</div><div class="stat-sub" id="tk-res-final-sub">Sesuai mode &amp; tinggi</div></div>
      </div>
    </div>

    <div class="card">
      <div class="card-h">
        <h2>✨ Analisis Gambar Denah dengan AI (Server Vercel)</h2>
        <button class="btn btn-primary btn-sm" id="btn-tk-ai" onclick="tkAnalyzeWithAI()">✨ Analisis Gambar dengan AI</button>
      </div>
      <div id="tk-ai-status" style="font-size:12.5px;color:var(--muted);margin-bottom:8px">
        Upload gambar denah di atas, lalu klik <b>Analisis Gambar dengan AI</b> untuk mendapatkan pembacaan dimensi, daftar item pekerjaan, dan catatan verifikasi.
      </div>
      <pre id="tk-ai-result" style="display:none;white-space:pre-wrap;font-family:inherit;font-size:13px;background:#F8FAFC;border:1px solid var(--border);border-radius:8px;padding:12px;color:var(--text);line-height:1.5"></pre>
    </div>

    <div class="card">
<!-- ... existing code ... -->
  tk.img = null;
  // ... existing code ...
const tk = {
  img: null,
  rawBase64: "",
  rawMime: "",
  mode: "cal",
  pxPerMeter: 0,
  calPts: [],
  linePts: [],
  areaPts: [],
  markPts: []
};
// ... existing code ...
function tkLoadImage(e) {
  const file = e.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const dataUrl = String(reader.result || "");
    const parts = dataUrl.split(",");
    tk.rawMime = file.type || "image/png";
    tk.rawBase64 = parts[1] || "";
    const img = new Image();
    img.onload = () => {
// ... existing code ...
  state.boq.push({ uid:"b"+Date.now(), itemId, vol:Number(vol.toFixed(3)), note });
  saveState(); renderBoq();
  toast(`Berhasil kirim ${fmt(vol,2)} ke BoQ!`);
}

async function tkAnalyzeWithAI() {
  const statusEl = document.getElementById("tk-ai-status");
  const resEl = document.getElementById("tk-ai-result");
  const btn = document.getElementById("btn-tk-ai");

  if (!tk.rawBase64) {
    toast("Upload gambar denah terlebih dahulu!");
    return;
  }

  btn.disabled = true;
  btn.textContent = "⏳ Menganalisis...";
  statusEl.textContent = "Mengirim gambar ke server /api/analyze (Gemini AI)...";
  resEl.style.display = "none";

  try {
    const resp = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        imageBase64: tk.rawBase64,
        mimeType: tk.rawMime
      })
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || "Gagal menghubungi server AI.");
    resEl.textContent = data.result || "Tidak ada hasil.";
    resEl.style.display = "block";
    statusEl.textContent = "Selesai! Hasil AI bersifat estimasi awal — tetap verifikasi dimensi & skala sebelum order material.";
    toast("Analisis AI selesai!");
  } catch (err) {
    statusEl.textContent = "Gagal: " + err.message + " (Pastikan aplikasi sudah di-deploy ke Vercel dan GEMINI_API_KEY sudah diisi.)";
    toast("Analisis AI gagal");
  } finally {
    btn.disabled = false;
    btn.textContent = "✨ Analisis Gambar dengan AI";
  }
}

// ---- INIT ----
<!-- ... existing code ... -->