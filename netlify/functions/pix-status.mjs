// GET /api/pix/:id  ->  { situacao: 'pago' | 'aguardando' | 'encerrado' }
// Devolve só a situação. Nome, e-mail e valor de quem pagou nunca saem do servidor.
const ENCERRADOS = ['canceled', 'cancelled', 'expired', 'failed', 'refunded', 'charged_back'];
const json = (dados, status = 200) =>
  Response.json(dados, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });

export default async (req, context) => {
  const token = Netlify.env.get('MP_ACCESS_TOKEN')?.trim();
  if (!token) return json({ erro: 'nao_configurado' }, 503);
  const id = context.params?.id ?? '';
  if (!/^[A-Z0-9]{10,64}$/i.test(id)) return json({ erro: 'id' }, 400);

  try {
    const resposta = await fetch(`https://api.mercadopago.com/v1/orders/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(10000),
    });
    if (!resposta.ok) return json({ erro: 'mercado_pago' }, resposta.status === 404 ? 404 : 502);
    const order = await resposta.json();
    // Outras cobranças da mesma conta não podem ser consultadas por aqui
    if (!String(order.external_reference ?? '').startsWith('apoio-')) return json({ erro: 'id' }, 404);
    if (order.status === 'processed' && order.status_detail === 'accredited') return json({ situacao: 'pago' });
    return json({ situacao: ENCERRADOS.includes(order.status) ? 'encerrado' : 'aguardando' });
  } catch (e) {
    console.error('falha ao consultar o mercado pago', e.name);
    return json({ erro: 'mercado_pago' }, 502);
  }
};

export const config = {
  path: '/api/pix/:id',
  method: 'GET',
  rateLimit: { windowSize: 60, windowLimit: 30, aggregateBy: ['ip', 'domain'] },
};
