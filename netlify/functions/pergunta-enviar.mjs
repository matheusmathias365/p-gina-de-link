// POST /api/perguntas  { texto, tipo }
// Guarda só o texto, a hora e o tema. Não guarda nome, e-mail, IP nem aparelho.
import { TEMAS } from '../../public/temas.js';
import { abrirCaixa, json, lerCorpo, outroSite } from '../lib/caixa.mjs';

const MAX = 300;

export default async (req, context) => {
  if (outroSite(req)) return json({ erro: 'origem' }, 403);
  const corpo = await lerCorpo(req, 4000);
  if (!corpo) return json({ erro: 'dados' }, 400);
  // Campo invisível: gente não preenche, robô sim. Finge que deu certo e descarta
  if (corpo.site) return json({ ok: true });

  const texto = typeof corpo.texto === 'string'
    ? corpo.texto.normalize('NFC').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\n{3,}/g, '\n\n').trim()
    : '';
  const tamanho = [...texto].length;
  if (tamanho < 2 || tamanho > MAX) return json({ erro: 'tamanho' }, 400);
  if (/https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|br|me|ly|io|gg|link|app|xyz)\b/i.test(texto)) return json({ erro: 'link' }, 400);

  const agora = Date.now();
  const chave = `${agora}-${crypto.randomUUID()}`;
  try {
    await abrirCaixa(context).setJSON(chave, { texto, tipo: typeof corpo.tipo === 'string' && Object.hasOwn(TEMAS, corpo.tipo) ? corpo.tipo : 'pergunta', em: agora, respondida: false });
    return json({ ok: true });
  } catch (e) {
    console.error('falha ao guardar pergunta', e.name);
    return json({ erro: 'guardar' }, 502);
  }
};

export const config = {
  path: '/api/perguntas',
  method: 'POST',
  rateLimit: { windowSize: 60, windowLimit: 5, aggregateBy: ['ip', 'domain'] },
};
