// api/verificar.js
// Consulta na AbacatePay se a cobrança específica foi paga.
// Ao chamar, a página envia ?id=<id da cobrança>.

export default async function handler(req, res) {
  const id = req.query.id;
  if (!id) return res.status(400).json({ erro: "falta o id" });

  try {
    const r = await fetch(
      "https://api.abacatepay.com/v2/transparents/check?id=" + encodeURIComponent(id),
      { headers: { Authorization: `Bearer ${process.env.ABACATEPAY_API_KEY}` } }
    );
    const j = await r.json();
    // Confirme na documentação se o status de pago é "PAID"
    const pago = j.data?.status === "PAID";
    return res.status(200).json({ pago });
  } catch {
    return res.status(500).json({ erro: "falha ao consultar" });
  }
}
