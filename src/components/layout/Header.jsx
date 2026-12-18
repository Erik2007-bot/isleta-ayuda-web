import { NavLink } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import "../../styles/Header.css";

export default function Header() {
  const { user, puedeInformar } = useAuth();
  return (
    <header className="header">
      <NavLink to="/" className="header__logo">
        <img
          src="/images/logo-isleta-ayuda.webp"
          width={228}
          height={152}
          alt=""
          className="header__image"
        />
        <span>Isleta Ayuda</span>
      </NavLink>

      <nav aria-label="Navegación principal" className="header__nav">
        <NavLink to="/" end>Inicio</NavLink>
        <NavLink to="/recursos">Recursos</NavLink>
        {puedeInformar && <NavLink to="/informes">Informes</NavLink>}
        <NavLink to="/ayuda">Ayuda</NavLink>
        <NavLink to={user ? "/perfil" : "/login"}>{user ? "Mi perfil" : "Iniciar sesión"}</NavLink>
      </nav>
    </header>
  );
}

