import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedeAval, prazoSemMotivo } from '../scripts/padroes-resposta.mjs';

const PEDIDO = 'Instale a versão nova do plugin e me avise.';

test('caso real de 18/12: resposta que só cita as frases da regra entre aspas não dispara', () => {
  const fala = 'Plugin 0.3.16 no ar. O fiscal agora pega "fica pronto amanhã" sem motivo e "posso seguir?" quando a ordem já foi dada.';
  assert.equal(pedeAval(fala, PEDIDO), null);
  assert.equal(prazoSemMotivo(fala), null);
});

test('citação no fim da fala, com aspas curvas ou crase, não dispara', () => {
  assert.equal(pedeAval('A frase que ele pega é \u201cposso seguir?\u201d', PEDIDO), null);
  assert.equal(pedeAval('Exemplo do detector: `quer que eu abra o PR?`', PEDIDO), null);
  assert.equal(prazoSemMotivo('Ele recusa `fica pronto amanhã` sem motivo.'), null);
});

test('a pergunta crua no fim ainda dispara, mesmo com citação antes', () => {
  assert.equal(pedeAval('O fiscal pega "posso seguir?". Terminei o plano. Posso seguir?', PEDIDO), 'aval_do_pedido');
  assert.equal(prazoSemMotivo('A regra cita "em 45 minutos". Isso fica pronto amanhã.'), 'prazo_longo');
});
