// api/leitura.js
// Devolve a leitura completa só se a cobrança estiver paga.
// Nome e data são tratados como dados, nunca como instruções.

const ABERTURAS = [
  "Seu ano começa pedindo coragem: algo que você vinha adiando volta a chamar.",
  "Há um clima de virada: o que parecia parado tende a ganhar movimento.",
  "Sua leitura fala em escolhas: menos portas abertas, e melhores.",
  "2027 convida você a aparecer mais e a se explicar menos.",
  "Um ciclo pede encerramento para que outro tenha espaço.",
];
const AMOR = ["Uma conversa sincera pode mudar o tom de tudo.", "Alguém perto pode merecer um segundo olhar, sem pressa."];
const DINHEIRO = ["Organize antes de ampliar.", "Uma habilidade sua pode virar renda se você mostrar para mais gente.", "Metas pequenas e constantes rendem mais que um salto."];
const TRABALHO = ["Comece algo com seu nome na frente.", "Parcerias pedem combinados claros.", "Construa base: rotina é sua aliada.", "Estude antes de decidir.", "Peça o reconhecimento que você merece."];
const MESES = ["Escolha uma prioridade.", "Ouça antes de responder.", "Mostre uma ideia.", "Arrume o que está solto.", "Aceite uma mudança pequena.", "Procure quem faz falta.", "Descanse sem culpa.", "Cobre o que é justo.", "Encerre uma pendência.", "Faça um primeiro convite.", "Confie no que você aprendeu.", "Celebre o que andou."];
const MESES_NOME = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

const reduz = (n) => ((n - 1) % 9) + 1;
const SIGNOS = [["Capricórnio", 19], ["Aquário", 18], ["Peixes", 20], ["Áries", 19], ["Touro", 20], ["Gêmeos", 20], ["Câncer", 22], ["Leão", 22], ["Virgem", 22], ["Libra", 22], ["Escorpião", 21], ["Sagitário", 21]];

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ erro: "use POST" });
  const { id, nome, data, foco, previaApenas } = req.body || {};
  if (!nome || !data) return res.status(400).json({ erro: "dados faltando" });

  // 1. Prévia é grátis; a leitura completa exige cobrança paga
  if (!previaApenas) try {
    const r = await fetch("https://api.abacatepay.com/v2/transparents/check?id=" + encodeURIComponent(id), {
      headers: { Authorization: `Bearer ${process.env.ABACATEPAY_API_KEY}` },
    });
    const j = await r.json();
    if (j.data?.status !== "PAID") return res.status(402).json({ erro: "pagamento não confirmado" });
  } catch {
    return res.status(500).json({ erro: "falha ao consultar" });
  }

  // 2. Monta a leitura com as regras fixas
  const letras = String(nome).normalize("NFD").replace(/[^a-zA-Z]/g, "").toUpperCase();
  const [a, m, d] = String(data).split("-").map(Number);
  const meio = Math.floor(letras.length / 2);
  const l1 = letras.charCodeAt(0) - 65;
  const l2 = letras.charCodeAt(meio) - 65;
  const periodo = m <= 4 ? 0 : m <= 8 ? 1 : 2;
  const signo = SIGNOS[d <= SIGNOS[m - 1][1] ? m - 1 : m % 12][0];
  const ano = reduz(d + m + 11);
  const pick = (arr, n) => arr[Math.abs(n) % arr.length];

  const blocos = [
    ["Amor", pick(AMOR, l1 + l2 + d + periodo)],
    ["Dinheiro", pick(DINHEIRO, l2 + a)],
    ["Trabalho", pick(TRABALHO, ano - 1)],
  ];
  const ordem = [Number(foco) || 0, ...[0, 1, 2].filter((i) => i !== Number(foco))];
  const cards = ordem.map((i) => blocos[i]);

  return res.status(200).json({
    previa: { signo, anoPessoal: ano, abertura: pick(ABERTURAS, l1 + d) },
    secoes: previaApenas ? [] : cards,
    mesAMes: previaApenas ? [] : MESES_NOME.map((n, i) => ({ mes: n, conselho: pick(MESES, i + ano + l1) })),
  });
}
