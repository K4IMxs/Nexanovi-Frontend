import { RecoverPasswordForm } from '../components/RecoverPasswordForm'
import styles from '../styles/pages/RecoverPasswordPage.module.css'

function ResetPasswordPage() {
  return (
    <div className={styles.wrapper}>
      <RecoverPasswordForm />
    </div>
  )
}

export { ResetPasswordPage }