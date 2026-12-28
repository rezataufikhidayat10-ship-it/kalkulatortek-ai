// api/analyze.js — Vercel Serverless Function
// File ini berjalan di server Vercel sehingga GEMINI_API_KEY aman di backend.

export default async function handler(req, res) {
  // Hanya izinkan metode POST
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Gunakan POST." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: "GEMINI_API_KEY belum dipasang di Environment Variables Vercel."
    });
  }

  try {
    const { imageBase64, mimeType, prompt } = req.body || {};

    if (!imageBase64 || !mimeType) {
      return res.status(400).json({
        error: "Data file (imageBase64 & mimeType) wajib dikirim."
      });
    }

    // Validasi tipe file yang didukung (Gambar & PDF)
    const allowed = [
      "image/png",
      "image/jpeg",
      "image/jpg",
      "image/webp",
      "image/gif",
      "application/pdf"
    ];

    if (!allowed.includes(mimeType)) {
      return res.status(400).json({
        error: `Format ${mimeType} belum didukung. Gunakan JPG, PNG, WEBP, atau PDF.`
      });
    }

    const defaultPrompt =
      "Kamu adalah quantity surveyor / estimator bangunan berpengalaman di Indonesia. " +
      "Analisis gambar denah / gambar kerja ini. Tuliskan secara ringkas dan terstruktur:\n" +
      "1. Perkiraan dimensi / ruangan yang terbaca (sebutkan jika skala atau angka kurang jelas).\n" +
      "2. Daftar item pekerjaan utama rumah tinggal yang relevan (tanah/pondasi, beton/struktur, dinding, plafon, lantai/keramik, pintu/jendela, cat, elektrikal, plumbing).\n" +
      "3. Catatan asumsi & hal yang wajib diverifikasi manual sebelum order material.\n" +
      "Gunakan bahasa Indonesia yang jelas.";

    // Menggunakan model terbaru: gemini-3.5-flash-lite
    const endpoint =
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt || defaultPrompt },
              {
                inline_data: {
                  mime_type: mimeType,
                  data: imageBase64
                }
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 1500
        }
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || "Gagal memanggil Gemini API."
      });
    }

    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || "")
        .join("\n")
        .trim() || "Tidak ada hasil teks yang dikembalikan oleh AI.";

    return res.status(200).json({ result: text });
  } catch (err) {
    return res.status(500).json({
      error: err.message || "Terjadi kesalahan di server."
    });
  }
}
