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
      "Kamu adalah Quantity Surveyor / Estimator bangunan berpengalaman di Indonesia. " +
      "Analisis gambar kerja / denah ini secara teliti (baca dimensi, anotasi, spesifikasi material). " +
      "Buat estimasi awal lengkap berupa JSON dengan struktur:\n" +
      "- ringkasan: penjelasan singkat proyek & dimensi utama yang terbaca.\n" +
      "- rab: array item pekerjaan (maksimal 15 item paling relevan), masing-masing berisi: kategori, uraian, volume (angka), satuan (m', m², m³, kg, bh, ls), hargaSatuan (estimasi wajar Rupiah di Indonesia, angka bulat).\n" +
      "- material: array estimasi kebutuhan material utama, masing-masing berisi: nama, jumlah (angka), satuan (sak, m³, btg, lbr, kg, bh, roll), catatan.\n" +
      "- catatan: array string hal-hal penting yang wajib diverifikasi manual di lapangan sebelum order material.\n" +
      "Gunakan bahasa Indonesia yang jelas. Jangan gunakan simbol LaTeX seperti $\\emptyset$ atau $\\pm$. Gunakan simbol biasa seperti Ø atau ±.";

    // Menggunakan model terbaru: gemini-3.5-flash-lite dengan Structured JSON Output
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
          maxOutputTokens: 3000,
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              ringkasan: { type: "STRING" },
              rab: {
                type: "ARRAY",
                items: {
                  type: "OBJECT",
                  properties: {
                    kategori: { type: "STRING" },
                    uraian: { type: "STRING" },
                    volume: { type: "NUMBER" },
                    satuan: { type: "STRING" },
                    hargaSatuan: { type: "NUMBER" }
                  },
                  required: ["uraian", "volume", "satuan", "hargaSatuan"]
                }
              },
              material: {
                type: "ARRAY",
                items: {
                  type: "OBJECT",
                  properties: {
                    nama: { type: "STRING" },
                    jumlah: { type: "NUMBER" },
                    satuan: { type: "STRING" },
                    catatan: { type: "STRING" }
                  },
                  required: ["nama", "jumlah", "satuan"]
                }
              },
              catatan: {
                type: "ARRAY",
                items: { type: "STRING" }
              }
            },
            required: ["ringkasan", "rab", "material", "catatan"]
          }
        }
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || "Gagal memanggil Gemini API."
      });
    }

    const rawText =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || "")
        .join("\n")
        .trim() || "";

    // Coba parsing JSON agar frontend bisa langsung render Tabel RAB & Material
    let parsed = null;
    try {
      const cleaned = rawText
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();
      parsed = JSON.parse(cleaned);
    } catch (_) {
      parsed = null;
    }

    return res.status(200).json({
      structured: parsed,
      result: rawText || "Tidak ada hasil yang dikembalikan oleh AI."
    });
  } catch (err) {
    return res.status(500).json({
      error: err.message || "Terjadi kesalahan di server."
    });
  }
}
