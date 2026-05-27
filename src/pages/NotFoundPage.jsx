import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './NotFoundPage.css';

export default function NotFoundPage() {
  const { isAuth } = useAuth();

  useEffect(() => {
    document.title = 'Página no encontrada — Blyp';
  }, []);

  return (
    <div className="notfound">
      <div className="notfound__box">
        <span className="notfound__code">404</span>
        <h1 className="notfound__title">Página no encontrada</h1>
        <p className="notfound__desc">
          La dirección que buscas no existe o ha sido movida.
        </p>
        <Link
          to={isAuth ? '/dashboard' : '/'}
          className="notfound__btn btn-primary"
        >
          {isAuth ? 'Ir al inicio' : 'Volver a Blyp'}
        </Link>
      </div>
    </div>
  );
}
