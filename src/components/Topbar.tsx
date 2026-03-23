import styles from '../styles/Topbar.module.css'

const links = [
  { label: 'Asesoría online',     href: '#' },
  { label: 'Estado de mi pedido', href: '#' },
  { label: 'Centro de ayuda',     href: '#' },
  { label: 'Contacto',            href: '#contact' },
]

function Topbar() {
  return (
    <div className={styles.topbar}>
      {links.map((link) => (
        <a key={link.label} href={link.href} className={styles.link}>
          {link.label}
        </a>
      ))}
    </div>
  )
}

export default Topbar
