import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { getStore } from '@netlify/blobs';

export const json = (dados, status = 200, extra = {}) =>
  Response.json(dados, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extra } });

// Prévias do Netlify usam outra caixa, para um teste nunca mexer nas perguntas de verdade
export const abrirCaixa = (context) =>
  getStore({ name: context?.deploy?.context === 'production' ? 'perguntas' : 'perguntas-teste', consistency: 'strong' });

export const outroSite = (req) => ['cross-site', 'same-site'].includes(req.headers.get('sec-fetch-site'));

export async function lerCorpo(req, max) {
  const texto = await req.text();
  if (texto.length > max) return null;
  try { const c = JSON.parse(texto); return c && typeof c === 'object' ? c : null; } catch { return null; }
}

const HORAS = 12;
const senha = () => Netlify.env.get('CAIXA_SENHA') ?? '';
const hash = (t) => createHash('sha256').update(t).digest();
const assinar = (exp) => createHmac('sha256', hash('sessao:' + senha())).update(String(exp)).digest('hex');
const iguais = (a, b) => timingSafeEqual(hash(a), hash(b));

// A senha precisa existir e ter pelo menos 10 caracteres
export const senhaPronta = () => senha().length >= 10;
export const senhaCerta = (t) => typeof t === 'string' && iguais(t, senha());
export const criarSessao = () => {
  const exp = Date.now() + HORAS * 3600e3;
  return `caixa=${exp}.${assinar(exp)}; Path=/api/caixa; HttpOnly; Secure; SameSite=Strict; Max-Age=${HORAS * 3600}`;
};
export const SAIR = 'caixa=; Path=/api/caixa; HttpOnly; Secure; SameSite=Strict; Max-Age=0';
export const sessaoValida = (req) => {
  if (!senhaPronta()) return false;
  const m = /(?:^|;\s*)caixa=(\d{13})\.([0-9a-f]{64})(?:;|$)/.exec(req.headers.get('cookie') ?? '');
  return !!m && Number(m[1]) > Date.now() && iguais(m[2], assinar(m[1]));
};
