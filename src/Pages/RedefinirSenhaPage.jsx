import { RedefinirSenhaForm } from '../components/RedefinirSenhaForm'
import styles from '../styles/pages/RecoverPasswordPage.module.css'

function ResetPasswordPage() {
  return (
    <div className={styles.wrapper}>
      <RedefinirSenhaForm />
    </div>
  )
}

export { ResetPasswordPage }