import { createContext, useContext, useEffect, useState } from "react"
import { registrarAoSessaoInvalida } from '../services/httpClient'
import { usuarioService } from "../services/userServices"
import { lerToken, persistirToken } from './authStorage'

const AuthContext = createContext(null)

function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(null)
    const [carregando, setCarregando] = useState(true)

    useEffect(() => {
        let cancelado = false

        registrarAoSessaoInvalida(() => {
            persistirToken(null)
            setUsuario(null)
        })

        async function hidratar() {
            if (!lerToken()) return
            try {
                const conta = await usuarioService.buscarContaAtual()
                if (!cancelado) setUsuario(conta)
            } catch {
                // 401 já foi tratado pelo httpClient; API fora do ar = segue deslogado
            }
        }

        hidratar().finally(() => {
            if (!cancelado) setCarregando(false)
        })

        return () => {
            cancelado = true
        }
    }, [])

    async function abrirSessao(sessao) {
        const token = sessao.accessToken ?? sessao.access_token
        persistirToken(token)

        // se o login não devolver o usuário, busca pela rota /usuarios/me
        const conta = sessao.usuario ?? (await usuarioService.buscarContaAtual())
        setUsuario(conta)
        return conta
    }

    async function login(email, senha) {
        const sessao = await usuarioService.verificarCredenciais(email, senha)
        if (!sessao) {
            return null
        }
        return abrirSessao(sessao)
    }

    function logout() {
        setUsuario(null)
        persistirToken(null)
    }

    async function cadastrar(dados) {
        await usuarioService.criar(dados)
        const conta = await login(dados.email, dados.senha)
        if (!conta) {
            throw new Error('Conta criada, mas não foi possível entrar. Tente fazer login.')
        }
        return conta
    }

    const valor = {
        usuario,
        autenticado: !!usuario,
        carregando,
        login,
        logout,
        cadastrar,
    }

    return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

function useAuth() {
    const contexto = useContext(AuthContext)
    if (!contexto) {
        throw new Error('useAuth precisa ser usado dentro de um AuthProvider')
    }
    return contexto
}

export { AuthProvider, useAuth }