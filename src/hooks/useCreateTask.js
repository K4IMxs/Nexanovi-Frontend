import { useState } from 'react'
import { taskService } from '../services/taskService'
import { useAuth } from '../context/AuthContext' // ajuste para o caminho/export do seu AuthContext

function useCreateTask(aoConcluir) {
    const { user, usuario } = useAuth() // ou const auth = useAuth()
    const [enviando, setEnviando] = useState(false)
    const [erro, setErro] = useState(null)

    async function criar(dados) {
        setEnviando(true)
        setErro(null)
        try {
            const userObj = user || usuario
            const userId = userObj && userObj.id

            if (!userId) {
                throw new Error('Usuário não autenticado.')
            }

            // Se taskService.criar esperar objeto:
            const nova = await taskService.criar({ ...dados, userId, usuarioId: userId })
            // Se taskService.criar esperar argumentos separadamente, use:
            // const nova = await taskService.criar(dados, userId)

            aoConcluir?.(nova)
            return nova
        } catch (e) {
            setErro(e)
            throw e
        } finally {
            setEnviando(false)
        }
    }

    return { criar, enviando, erro }
}

export { useCreateTask }