// `useState` guarda a frase devolvida pela API e o erro do envio, se houver.
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import { Button } from './Button'
import { Card } from './Card'
import { Input } from './Input'
// Pede à API o e-mail com o link de redefinição.
import { usuarioService } from '../services/userServices'
import styles from '../styles/components/RecoverPasswordForm.module.css'

const scheme = z.object({
    email: z.string().min(1, 'Informe seu e-mail').email('E-mail inválido')
})

/** Pede à API (`POST /usuarios/esqueci-senha`) um link de redefinição, que ela
envia por e-mail pelo Resend. A API responde a MESMA frase exista ou não a
conta — não revelar se um e-mail está cadastrado é prática de segurança —,
e a tela só repete essa frase. **/

function RecoverPasswordForm() {
    // `null` = mostra o formulário; com a frase da API = mostra a confirmação.
    const [message, setMessage] = useState(null)
    const [erroGeral, setErroGeral] = useState(null)
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm({ resolver: zodResolver(scheme) })

    async function aoSubmit({ email }) {
        setErroGeral(null)
        try {
            const resposta = await usuarioService.solicitarRedefinicao(email)
            setMessage(resposta.mensagem)
        } catch (erro) {
            setErroGeral(erro.message)
        }
    }

    if (message) {
        return (
            <Card className={styles.Card}>
                <h1 className={styles.title}>Verifique seu e-mail</h1>
                <p className={styles.message}>{message}</p>
                <Link to="/login" className={styles.link}>
                    Voltar para o login
                </Link>
            </Card>
        )
    }

    return (
        <Card className={styles.Card}>
            <h1 className={styles.title}>Recuperar senha</h1>
            <p className={styles.message}>Informe seu e-mail e enviaremos instruções de recuperação</p>
            <form onSubmit={handleSubmit(aoSubmit)} className={styles.form} noValidate>
                <Input
                    label="E-mail"
                    id="email"
                    type="email"
                    placeholder="Digite seu e-mail."
                    autoComplete="email"
                    error={errors.email?.message}
                    {...register('email')}
                />
                {erroGeral ? (
                    <p role="alert" className={styles.erroGeral}>
                        {erroGeral}
                    </p>
                ) : null}
                <Button type="submit" variant="primary" disabled={isSubmitting}>
                    {isSubmitting ? 'Enviando...' : 'Enviar instruções'}
                </Button>
            </form>
            <p className={styles.footer}>
                <Link to="/login">Voltar para o login</Link>
            </p>
        </Card>
    )
}

export { RecoverPasswordForm }