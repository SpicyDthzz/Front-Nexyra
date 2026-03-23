import { useTransitionStore } from '../lib/usePageTransition'
import styles from '../styles/PageLoader.module.css'

function PageLoader() {
  const loading = useTransitionStore((s) => s.loading)

  if (!loading) return null

  return (
    <div className={styles.overlay}>
      <div className={styles.spinner}>
        <div className={styles.ring} />
        <span className={styles.logo}>
          Spicy<span className={styles.accent}>Techzz</span>
        </span>
      </div>
    </div>
  )
}

export default PageLoader
