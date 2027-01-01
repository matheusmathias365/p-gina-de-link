// Caixa de entrada, só com sessão aberta
// GET lista   |   PATCH { id, respondida }   |   DELETE { id }
import { TEMAS } from '../../public/temas.js';
import { abrirCaixa, json, lerCorpo, outroSite, sessaoValida } from '../lib/caixa.mjs';

const LIMITE = 100;

export default async (req, context) => {
  if (outroSite(req)) return json({ erro: 'origem' }, 403);
  if (!sessaoValida(req)) return json({ erro: 'sessao' }, 401);
  const caixa = abrirCaixa(context);
  try {
    if (req.method === 'GET') {
      const { blobs } = await caixa.list();
      const chaves = blobs.map((b) => b.key).sort().reverse();
      const itens = await Promise.all(chaves.slice(0, LIMITE).map(async (id) => {
        const p = await caixa.get(id, { type: 'json' });
        return p && { id, texto: p.texto, tipo: Object.hasOwn(TEMAS, p.tipo ?? '') ? p.tipo : 'pergunta', em: p.em, respondida: !!p.respondida };
      }));
      return json({ total: chaves.length, perguntas: itens.filter(Boolean) });
    }
    const corpo = await lerCorpo(req, 1000);
    const id = corpo?.id;
    if (typeof id !== 'string' || !/^\d{13}-[0-9a-f-]{36}$/.test(id)) return json({ erro: 'id' }, 400);
    if (req.method === 'DELETE') { await caixa.delete(id); return json({ ok: true }); }
    const atual = await caixa.get(id, { type: 'json' });
    if (!atual) return json({ erro: 'id' }, 404);
    await caixa.setJSON(id, { ...atual, respondida: corpo.respondida === true });
    return json({ ok: true });
  } catch (e) {
    console.error('falha na caixa', e.name);
    return json({ erro: 'caixa' }, 502);
  }
};

export const config = { path: '/api/caixa', method: ['GET', 'PATCH', 'DELETE'] };
