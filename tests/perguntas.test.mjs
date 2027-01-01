import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { BlobsServer } from '@netlify/blobs/server';
import { TEMAS } from '../public/temas.js';
import enviar from '../netlify/functions/pergunta-enviar.mjs';
import entrar from '../netlify/functions/caixa-entrar.mjs';
import caixa from '../netlify/functions/caixa.mjs';

let servidor, pasta, senha;
before(async () => {
  pasta = await mkdtemp(join(tmpdir(), 'caixa-'));
  servidor = new BlobsServer({ directory: pasta, token: 't' });
  const { port } = await servidor.start();
  const url = `http://localhost:${port}`;
  process.env.NETLIFY_BLOBS_CONTEXT = Buffer.from(JSON.stringify({ edgeURL: url, uncachedEdgeURL: url, siteID: 's', token: 't', primaryRegion: 'us-east-2' })).toString('base64');
  globalThis.Netlify = { env: { get: (k) => (k === 'CAIXA_SENHA' ? senha : process.env[k]) } };
});
after(async () => { await servidor.stop(); await rm(pasta, { recursive: true, force: true }); });
beforeEach(() => { senha = 'uma-senha-bem-longa'; });

const ctx = { deploy: { context: 'production' } };
const req = (url, method, corpo, cab = {}) => new Request('https://x' + url, { method, headers: cab, body: corpo === undefined ? undefined : JSON.stringify(corpo) });
const manda = (corpo, cab) => enviar(req('/api/perguntas', 'POST', corpo, cab), ctx);
const login = async (s = senha) => { const r = await entrar(req('/api/caixa/entrar', 'POST', { senha: s })); return [r.status, r.headers.get('set-cookie')]; };
const usa = (method, corpo, cookie, c = ctx) => caixa(req('/api/caixa', method, corpo, cookie ? { cookie: cookie.split(';')[0] } : {}), c);

test('caixa começa vazia, recebe, marca e apaga', async () => {
  const [st, ck] = await login(); assert.equal(st, 200);
  assert.match(ck, /HttpOnly; Secure; SameSite=Strict/);
  // nenhuma pergunta aparece sem alguém ter escrito
  assert.deepEqual(await (await usa('GET', undefined, ck)).json(), { total: 0, perguntas: [] });
  assert.equal((await manda({ texto: '  Qual foi o melhor dia de 2026?  ' }, { 'x-nf-client-connection-ip': '1.2.3.4', 'user-agent': 'AparelhoX' })).status, 200);
  const d = await (await usa('GET', undefined, ck)).json();
  assert.equal(d.total, 1); assert.equal(d.perguntas[0].texto, 'Qual foi o melhor dia de 2026?');
  assert.deepEqual(Object.keys(d.perguntas[0]).sort(), ['em', 'id', 'respondida', 'texto', 'tipo']);
  assert.doesNotMatch(JSON.stringify(d), /1\.2\.3\.4|AparelhoX/);
  const id = d.perguntas[0].id;
  // prévia não enxerga a caixa de produção
  assert.equal((await (await usa('GET', undefined, ck, { deploy: { context: 'deploy-preview' } })).json()).total, 0);
  assert.equal((await usa('PATCH', { id, respondida: true }, ck)).status, 200);
  assert.equal((await (await usa('GET', undefined, ck)).json()).perguntas[0].respondida, true);
  assert.equal((await usa('DELETE', { id }, ck)).status, 200);
  assert.equal((await (await usa('GET', undefined, ck)).json()).total, 0);
});
test('guarda o tipo, e tipo desconhecido vira pergunta', async () => {
  const [, ck] = await login();
  await manda({ texto: 'foi eu que comi', tipo: 'confissao' }); await manda({ texto: 'tudo bem?', tipo: '<b>' }); await manda({ texto: 'treta', tipo: 'tribunal' }); await manda({ texto: 'x y', tipo: 'constructor' });
  const d = await (await usa('GET', undefined, ck)).json();
  assert.deepEqual(d.perguntas.map((p) => p.tipo).sort(), ['confissao', 'pergunta', 'pergunta', 'tribunal']);
  for (const p of d.perguntas) await usa('DELETE', { id: p.id }, ck);
});
test('todo tema tem o necessário e cabe na faixa', () => {
  for (const [id, t] of Object.entries(TEMAS)) { for (const c of ['nome', 'faixa', 'titulo', 'sub', 'dica', 'papel']) assert.ok(t[c], id + ' sem ' + c); assert.ok(t.faixa.length <= 15, id); }
});
test('sem sessão ninguém lê, marca nem apaga', async () => {
  const falso = `caixa=${Date.now() + 1e6}.${'a'.repeat(64)}`;
  for (const m of ['GET', 'PATCH', 'DELETE']) for (const ck of [undefined, falso])
    assert.equal((await usa(m, m === 'GET' ? undefined : { id: 'x' }, ck)).status, 401);
});
test('senha errada, curta ou ausente não entra, e trocar a senha derruba a sessão', async () => {
  assert.equal((await login('errada'))[0], 401);
  assert.equal((await entrar(req('/api/caixa/entrar', 'POST', {}))).status, 401);
  const [, ck] = await login(); senha = 'outra-senha-bem-longa';
  assert.equal((await usa('GET', undefined, ck)).status, 401);
  for (const s of ['', 'curta']) { senha = s; assert.equal((await login(s))[0], 503); }
});
test('recusa texto vazio, longo, com link, de outro site e de robô', async () => {
  for (const c of [{}, { texto: 'a' }, { texto: 'x'.repeat(301) }, { texto: 5 }, { texto: 'veja https://golpe' }, { texto: 'entra em golpe.com agora' }]) assert.equal((await manda(c)).status, 400);
  assert.equal((await manda({ texto: 'oi tudo bem' }, { 'sec-fetch-site': 'cross-site' })).status, 403);
  assert.equal((await manda({ texto: 'oi tudo bem', site: 'robo' })).status, 200);
  const [, ck] = await login(); assert.equal((await (await usa('GET', undefined, ck)).json()).total, 0);
});
test('id fora do formato é recusado', async () => { const [, ck] = await login(); assert.equal((await usa('DELETE', { id: '../outra' }, ck)).status, 400); });
