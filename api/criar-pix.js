// api/criar-pix.js
// Cria uma cobrança Pix de R$ 4,50 só para quem clicou.
// A chave fica na variável de ambiente ABACATEPAY_API_KEY (configurada na Vercel).

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ erro: "use POST" });

  const externalId = "leitura-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);

  try {
    const r = await fetch("https://api.abacatepay.com/v2/transparents/create", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.ABACATEPAY_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        method: "PIX",
        data: {
          amount: 450, // R$ 4,50 em centavos, fixo no servidor
          description: "Leitura de numerologia para entretenimento",
          externalId,
        },
      }),
    });
    const j = await r.json();
    if (!r.ok || !j.data) {
      // Registra a resposta da AbacatePay nos logs (sem a chave)
      console.error("AbacatePay recusou o Pix:", r.status, JSON.stringify(j));
      return res.status(502).json({ erro: "pix não gerado" });
    }

    return res.status(200).json({
      id: j.data.id,
      brCode: j.data.brCode,
      brCodeBase64: j.data.brCodeBase64,
    });
  } catch {
    return res.status(500).json({ erro: "falha ao falar com o pagamento" });
  }
}
