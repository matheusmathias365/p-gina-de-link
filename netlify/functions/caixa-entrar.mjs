// POST /api/caixa/entrar { senha }  abre a sessão   |   DELETE  encerra
import { criarSessao, json, lerCorpo, outroSite, SAIR, senhaCerta, senhaPronta } from '../lib/caixa.mjs';

export default async (req) => {
  if (outroSite(req)) return json({ erro: 'origem' }, 403);
  if (req.method === 'DELETE') return json({ ok: true }, 200, { 'Set-Cookie': SAIR });
  if (!senhaPronta()) return json({ erro: 'sem_senha' }, 503);
  const corpo = await lerCorpo(req, 1000);
  if (!senhaCerta(corpo?.senha)) return json({ erro: 'senha' }, 401);
  return json({ ok: true }, 200, { 'Set-Cookie': criarSessao() });
};

export const config = {
  path: '/api/caixa/entrar',
  method: ['POST', 'DELETE'],
  rateLimit: { windowSize: 60, windowLimit: 6, aggregateBy: ['ip', 'domain'] },
};
