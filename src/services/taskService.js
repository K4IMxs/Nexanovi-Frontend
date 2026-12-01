import { requisicao, requisicaoPaginada } from './httpClient'

const LIMITE_MAXIMO = 1000
const BASE = '/tarefas'

const ORDENACAO = {
  recente: { ordenarPor: 'criadoEm', ordem: 'desc' },
  prazo: { ordenarPor: 'prazo', ordem: 'asc' },
  prioridade: { ordenarPor: 'prioridade', ordem: 'asc' },
}

function semFiltro(valor) {
  return valor === 'todas' ? undefined : valor
}

async function listar({ busca, status, prioridade, ordenarPor = 'recente', limite = LIMITE_MAXIMO } = {}) {
  return requisicaoPaginada(BASE, {
    consulta: {
      busca,
      status: semFiltro(status),
      prioridade: semFiltro(prioridade),
      ...ORDENACAO[ordenarPor],
      limit: limite,
    },
  })
}

async function criar({ titulo, prioridade, prazo }) {
  return requisicao(BASE, { metodo: 'POST', corpo: { titulo, prioridade, prazo } })
}

async function atualizar(id, dadosParciais) {
  return requisicao(`${BASE}/${id}`, { metodo: 'PATCH', corpo: dadosParciais })
}

async function remover(id) {
  await requisicao(`${BASE}/${id}`, { metodo: 'DELETE' })
}

async function resumo() {
  return requisicao(`${BASE}/resumo`)
}

async function analytics(dias = 7) {
  return requisicao(`${BASE}/analytics`, { consulta: { dias } })
}

const taskService = {
  listar,
  criar,
  atualizar,
  remover,
  resumo,
  analytics,
}

export { taskService }