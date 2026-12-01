import { useId, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useUpdateTask } from '../hooks/useUpdateTask'
import { useCreateTask } from '../hooks/useCreateTask'
import { Button } from './Button'
import { Input } from './Input'
import { Select } from './Select'
import styles from '../styles/components/TaskForm.module.css'

// "valor" tem de ser exatamente o que o backend aceita (com acento, minúsculo)
const PRIORIDADES = [
  { valor: 'baixa', rotulo: 'Baixa' },
  { valor: 'média', rotulo: 'Média' },
  { valor: 'alta', rotulo: 'Alta' },
  { valor: 'urgente', rotulo: 'Urgente' },
]

const esquema = z.object({
  titulo: z.string().min(1, 'Informe o título da tarefa.'),
  prioridade: z.enum(['baixa', 'média', 'alta', 'urgente']),
  prazo: z.string().optional(),
})

function TaskForm({ tarefaEmEdicao, aoSalvar, aoCancelar }) {
  const [erroGeral, setErroGeral] = useState(null)
  const editando = !!tarefaEmEdicao
  const idBase = useId()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(esquema),
    defaultValues: {
      titulo: tarefaEmEdicao?.titulo ?? '',
      prazo: tarefaEmEdicao?.prazo ?? '',
      prioridade: tarefaEmEdicao?.prioridade ?? 'média',
    },
  })

  const { criar } = useCreateTask()
  const { atualizar } = useUpdateTask()

  async function aoSubmeter(dados) {
    setErroGeral(null)
    const payload = { ...dados, prazo: dados.prazo || null }
    try {
      if (editando) {
        await atualizar(tarefaEmEdicao.id, {
          ...payload,
          status: tarefaEmEdicao.status,
        })
      } else {
        await criar(payload)
        reset()
      }
      aoSalvar()
    } catch (erro) {
      const mensagem = typeof erro === 'string' ? erro : erro?.message
      setErroGeral(mensagem || 'Ocorreu um erro ao salvar a tarefa.')
    }
  }

  return (
    <form onSubmit={handleSubmit(aoSubmeter)} className={styles.formulario} noValidate>
      <Input
        label="Título"
        id={`${idBase}-titulo`}
        placeholder="O que você precisa fazer?"
        error={errors.titulo?.message}
        {...register('titulo')}
      />

      <div className={styles.linha}>
        <Select
          label="Prioridade"
          id={`${idBase}-prioridade`}
          {...register('prioridade')}
        >
          {PRIORIDADES.map((p) => (
            <option key={p.valor} value={p.valor}>
              {p.rotulo}
            </option>
          ))}
        </Select>

        <Input
          label="Prazo (opcional)"
          id={`${idBase}-prazo`}
          type="date"
          {...register('prazo')}
        />
      </div>

      {erroGeral ? (
        <p role="alert" className={styles.erroGeral}>
          {erroGeral}
        </p>
      ) : null}

      <div className={styles.acoes}>
        {aoCancelar ? (
          <Button type="button" variant="ghost" onClick={aoCancelar}>
            Cancelar
          </Button>
        ) : null}

        <Button type="submit" variant="primary" disabled={isSubmitting}>
          {isSubmitting
            ? 'Salvando...'
            : editando
            ? 'Salvar alterações'
            : 'Adicionar tarefa'}
        </Button>
      </div>
    </form>
  )
}

export { TaskForm }