// api/analyze.js — Vercel Serverless Function
// File ini berjalan di server Vercel sehingga GEMINI_API_KEY aman di backend.

export default async function handler(req, res) {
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
      "Analisis gambar kerja / denah ini secara teliti (baca dimensi, anotasi, dan spesifikasi material). " +
      "Keluarkan hasil berupa JSON dengan struktur:\n" +
      "- ringkasan: penjelasan singkat proyek & dimensi utama yang terbaca.\n" +
      "- rab: array item pekerjaan utama untuk estimasi RAB (maksimal 20 item), masing-masing berisi: kategori (mis. Struktur/Arsitektur/Pondasi), uraian, volume (angka), satuan (m³, m², m', kg, titik, ls), hargaSatuan (angka perkiraan wajar Rupiah di Indonesia).\n" +
      "- material: array estimasi kebutuhan material utama (maksimal 20 item paling relevan), masing-masing berisi: nama, jumlah (angka), satuan (sak, m³, m², m', btg, lbr, kg, bh, roll), catatan (spesifikasi/asumsi singkat).\n" +
      "- catatan: array string hal-hal penting yang wajib diverifikasi manual di lapangan sebelum order material.\n" +
      "Gunakan bahasa Indonesia yang jelas. Jangan gunakan simbol LaTeX seperti $\\emptyset$ atau $\\pm$. Gunakan simbol biasa seperti Ø atau ±.";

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
          maxOutputTokens: 3500,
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
