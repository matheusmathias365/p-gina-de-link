// POST /api/pix  { valor, email }  ->  { id, codigo }
// Cria a cobrança Pix no Mercado Pago. O Access Token só existe aqui, no servidor.
const MIN = 1;
const MAX = 5000;
const json = (dados, status = 200) =>
  Response.json(dados, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });

export default async (req, context) => {
  // Só aceita pedidos feitos pela própria página
  if (req.headers.get('sec-fetch-site') === 'cross-site') return json({ erro: 'origem' }, 403);

  const token = Netlify.env.get('MP_ACCESS_TOKEN')?.trim();
  // O código mostra em qual ambiente do Netlify a variável está faltando
  if (!token) return json({ erro: 'nao_configurado', codigo: `sem_token_${context?.deploy?.context ?? 'desconhecido'}` }, 503);

  // Aponta troca de credencial sem revelar o valor
  if (/^APP_USR-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token)) return json({ erro: 'nao_configurado', codigo: 'colou_public_key' }, 503);
  if (!/^(APP_USR|TEST)-\S+$/.test(token)) return json({ erro: 'nao_configurado', codigo: 'nao_e_access_token' }, 503);

  let corpo;
  try {
    const texto = await req.text();
    if (texto.length > 1000) return json({ erro: 'dados' }, 413);
    corpo = JSON.parse(texto);
  } catch {
    return json({ erro: 'dados' }, 400);
  }

  const valor = corpo?.valor;
  const email = typeof corpo?.email === 'string' ? corpo.email.trim() : '';
  if (typeof valor !== 'number' || !Number.isFinite(valor) || valor < MIN || valor > MAX) return json({ erro: 'valor' }, 400);
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ erro: 'email' }, 400);

  const total = valor.toFixed(2);
  try {
    const resposta = await fetch('https://api.mercadopago.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'X-Idempotency-Key': crypto.randomUUID(),
      },
      body: JSON.stringify({
        type: 'online',
        processing_mode: 'automatic',
        external_reference: `apoio-${crypto.randomUUID()}`,
        total_amount: total,
        payer: { email },
        transactions: { payments: [{ amount: total, payment_method: { id: 'pix', type: 'bank_transfer' } }] },
      }),
      signal: AbortSignal.timeout(15000),
    });
    const order = await resposta.json().catch(() => null);
    const codigo = order?.transactions?.payments?.[0]?.payment_method?.qr_code;
    if (!resposta.ok || !order?.id || !codigo) {
      // Só o código do erro sai daqui, nunca a mensagem, o e-mail ou o token
      const motivo = String(order?.errors?.[0]?.code ?? order?.code ?? 'sem_detalhe');
      const codigo = `${resposta.status}_${/^[a-z0-9_]{1,60}$/i.test(motivo) ? motivo : 'sem_detalhe'}`;
      console.error('mercado pago recusou', codigo);
      return json({ erro: 'mercado_pago', codigo }, 502);
    }
    return json({ id: order.id, codigo });
  } catch (e) {
    console.error('falha ao chamar o mercado pago', e.name);
    return json({ erro: 'mercado_pago', codigo: 'sem_conexao' }, 502);
  }
};

export const config = {
  path: '/api/pix',
  method: 'POST',
  rateLimit: { windowSize: 60, windowLimit: 6, aggregateBy: ['ip', 'domain'] },
};
