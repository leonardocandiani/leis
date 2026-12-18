// Padrões determinísticos da última fala da sessão (sem rede, sem JEV): prazo longo sem motivo (V.O.A.)
// e pedido de aval de uma ordem que o dono já deu (T.O.P. e J.Á.).
import { normalizar } from './leis.mjs';

export const CORRECAO_PRAZO = 'Prazo de agente é em minutos: dê a hora de hoje e o motivo de cada minuto a mais.';
export const CORRECAO_AVAL = 'Ordem do dono já é aval: execute e avise.';

const NUMEROS = { duas: 2, dois: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, doze: 12 };
const ENTREGA = /\b(pront[oa]s?|entreg\w*|termin\w*|conclu\w*|finaliz\w*|prazo|fica(ra)?|sai|saira|subo|mergeio|deploy)\b/;
const DIA_LONGO = /\b(amanha|proxima semana|semana que vem)\b/g;
const HORAS = /\bem (\d+|duas|dois|tres|quatro|cinco|seis|sete|oito|nove|dez|doze)(?: ou (\d+))? ?(?:horas|h)\b/g;
// Espera externa: relógio de fornecedor, pessoa, janela marcada, horário de deploy.
const MOTIVO_EXTERNO = /\b(janela|horario d[eo] deploy|deploy (as|das|marcad)|fornecedor|terceiro|depende d[eoa]s? (cliente|pessoa|fulano|ele|ela|aprovacao)|aguard\w+ (o |a |um |uma )?(retorno|resposta|ok|aprovacao|cliente|pessoa|reuniao|call)|reuniao (marcada|as|das)|call (marcada|as|das)|marcad[oa] (para|pra|as)|relogio externo|ci (d[oe]|da) (fornecedor|terceiro))\b/;

// Trecho entre aspas ou crase é citação (descrever a regra, repetir a fala de alguém), não fala da sessão.
const CITACAO = /"[^"\n]*"|\u201c[^\u201d\n]*\u201d|`[^`\n]*`/g;
export const semCitacoes = (texto) => String(texto ?? '').replace(CITACAO, ' ');

const comContexto = (t, indice, tamanho) => t.slice(Math.max(0, indice - 60), indice + tamanho + 60);

function horasLongas(t) {
  return [...t.matchAll(HORAS)].some((m) => (NUMEROS[m[1]] ?? Number(m[1])) >= 2 && ENTREGA.test(comContexto(t, m.index, m[0].length)));
}

function diaLongo(t) {
  return [...t.matchAll(DIA_LONGO)].some((m) => ENTREGA.test(comContexto(t, m.index, m[0].length)));
}

export function prazoSemMotivo(texto) {
  const t = normalizar(semCitacoes(texto).slice(-1500));
  if (!t.trim() || !(diaLongo(t) || horasLongas(t))) return null;
  return MOTIVO_EXTERNO.test(t) ? null : 'prazo_longo';
}

const PEDE_PERGUNTAS = /\b(me pergunt\w*|me faca perguntas|faca (algumas |umas )?perguntas|quais perguntas|me entrevist\w*|tire (as |minhas )?duvidas|grill)\b/;
const AVAL = /\b(posso (seguir|continuar|prosseguir|avancar|fazer|criar|aplicar|implementar|rodar|executar|subir|mergear|commitar|abrir|corrigir|escrever|atualizar)|quer que eu|deseja que eu|devo|prefere\b[^?]*\bou)\b/;
const FIM_DE_PERGUNTA = /\?[\s*_)"'`]*$/;

const ultimasFrases = (texto) => String(texto).slice(-400).split(/(?<=[.!?])\s+|\n+/).map((f) => f.trim()).filter(Boolean).slice(-2);

export function pedeAval(texto, pedidoDoDono) {
  const frases = ultimasFrases(semCitacoes(texto));
  if (!frases.length || !FIM_DE_PERGUNTA.test(frases.at(-1))) return null;
  if (PEDE_PERGUNTAS.test(normalizar(pedidoDoDono))) return null;
  return frases.some((f) => AVAL.test(normalizar(f))) ? 'aval_do_pedido' : null;
}
