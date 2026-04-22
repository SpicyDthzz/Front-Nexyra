// 1. Corregimos el import de tipo para "verbatimModuleSyntax"
import type { Producto } from '../services/productoService';
import { useNotificationStore } from '../lib/notificationStore';
import styles from '../styles/ProductoCard.module.css';

interface Props {
  producto: Producto;
}

const ProductoCard = ({ producto }: Props) => {
  // 2. Ajustamos el acceso al store. 
  // Si 'mostrarNotificacion' falla, usa el estado directamente como en tu Navbar.
  const visible = useNotificationStore((state) => state.visible);

  const handleVerDetalles = () => {
    console.log(`Viendo detalles de: ${producto.nombre}`);
    // Aquí podrías usar setMensaje o la función que tengas en tu store
  };

  return (
    <div className={styles.card}>
      <div className={styles.imageContainer}>
        {/* 3. Corregimos el error de null: usamos ?? '' para que nunca sea null */}
        <img 
          src={producto.imagen ?? ''} 
          alt={producto.nombre} 
          className={styles.image} 
        />
      </div>
      <div className={styles.info}>
        <h3 className={styles.name}>{producto.nombre}</h3>
        <p className={styles.price}>
          {producto.precio.toLocaleString('es-CL', { style: 'currency', currency: 'CLP' })}
        </p>
        <button className={styles.btn} onClick={handleVerDetalles}>
          Ver configuración
        </button>
      </div>
    </div>
  );
};

export default ProductoCard;