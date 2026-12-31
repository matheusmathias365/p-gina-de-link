import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import criar from '../netlify/functions/pix-criar.mjs';
import status from '../netlify/functions/pix-status.mjs';

let token, chamadas, resposta;
beforeEach(() => {
  token = 'APP_USR-1-2-abc-3'; chamadas = [];
  resposta = [201, { id: 'ORD01TESTE000000', transactions: { payments: [{ payment_method: { qr_code: 'CODIGO' } }] } }];
  globalThis.Netlify = { env: { get: () => token } };
  globalThis.fetch = async (url, op) => { chamadas.push({ url, ...op }); return Response.json(resposta[1], { status: resposta[0] }); };
  console.error = () => {};
});
const post = (corpo, cab = {}) => criar(new Request('https://x/api/pix', { method: 'POST', headers: cab, body: typeof corpo === 'string' ? corpo : JSON.stringify(corpo) }));
const get = (id) => status(new Request('https://x/api/pix/' + id), { params: { id } });
const bom = { valor: 10.5, email: 'a@b.com' };

test('cria a cobrança no formato da API Orders', async () => {
  const r = await post(bom);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { id: 'ORD01TESTE000000', codigo: 'CODIGO' });
  const c = chamadas[0], b = JSON.parse(c.body);
  assert.equal(c.url, 'https://api.mercadopago.com/v1/orders');
  assert.ok(c.headers['X-Idempotency-Key']);
  assert.equal(b.total_amount, '10.50');
  assert.deepEqual(b.transactions.payments[0], { amount: '10.50', payment_method: { id: 'pix', type: 'bank_transfer' } });
});
test('recusa valor ou e-mail inválido sem chamar a API', async () => {
  for (const c of [{ ...bom, valor: 0 }, { ...bom, valor: -5 }, { ...bom, valor: 5001 }, { ...bom, valor: '10' }, { ...bom, email: 'x' }, { valor: 10 }, 'lixo', 'null'])
    assert.equal((await post(c)).status, 400);
  assert.equal(chamadas.length, 0);
});
test('recusa pedido vindo de outro site', async () => assert.equal((await post(bom, { 'sec-fetch-site': 'cross-site' })).status, 403));
test('sem token avisa que não está configurado', async () => { token = ''; assert.equal((await post(bom)).status, 503); assert.equal((await get('ORD01TESTE000000')).status, 503); });
test('erro do Mercado Pago não vaza detalhes', async () => {
  resposta = [401, { message: 'segredo' }];
  const r = await post(bom); assert.equal(r.status, 502); assert.deepEqual(await r.json(), { erro: 'mercado_pago', codigo: '401_sem_detalhe' });
  resposta = [400, { errors: [{ code: 'invalid_email_for_sandbox', message: 'segredo' }] }];
  assert.deepEqual(await (await post(bom)).json(), { erro: 'mercado_pago', codigo: '400_invalid_email_for_sandbox' });
});
test('situação do pagamento', async () => {
  const caso = async (s, d, ref = 'apoio-1') => { resposta = [200, { status: s, status_detail: d, external_reference: ref, payer: { email: 'x' } }]; return (await get('ORD01TESTE000000')).json(); };
  assert.deepEqual(await caso('processed', 'accredited'), { situacao: 'pago' });
  assert.deepEqual(await caso('action_required', 'waiting_transfer'), { situacao: 'aguardando' });
  assert.deepEqual(await caso('expired', 'expired'), { situacao: 'encerrado' });
  assert.deepEqual(await caso('processed', 'accredited', 'outra-venda'), { erro: 'id' });
});
test('id malicioso não chega na API', async () => { assert.equal((await get('../v1/payments')).status, 400); assert.equal(chamadas.length, 0); });
test('sem token informa o ambiente, e espaços no token são ignorados', async () => {
  token = '';
  const r = await criar(new Request('https://x/api/pix', { method: 'POST', body: JSON.stringify(bom) }), { deploy: { context: 'production' } });
  assert.equal((await r.json()).codigo, 'sem_token_production');
  token = ' APP_USR-1-2-abc-3 \n'; await post(bom);
  assert.equal(chamadas[0].headers.Authorization, 'Bearer APP_USR-1-2-abc-3');
});
test('credencial trocada é apontada sem chamar a API nem revelar o valor', async () => {
  for (const [t, codigo] of [['APP_USR-00000000-0000-0000-0000-000000000000', 'colou_public_key'], ['a1b2c3d4e5', 'nao_e_access_token'], ['Bearer APP_USR-1-2-abc-3', 'nao_e_access_token']]) {
    token = t;
    assert.deepEqual(await (await post(bom)).json(), { erro: 'nao_configurado', codigo });
  }
  assert.equal(chamadas.length, 0);
});
