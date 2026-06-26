import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useUser } from '../context/UserContext'; 
import './Header.css';

const Header = ({ onLogout }) => {
  const { user, setUser } = useUser();
  const [menuOpen, setMenuOpen] = useState(false);
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    // Esperar a que las fuentes se carguen
    document.fonts.ready.then(() => {
      setFontsLoaded(true);
    });

    // Verificar sesión del usuario
    const checkSession = async () => {
      try {
        const response = await fetch('/api/session/', {
          method: 'GET',
          credentials: 'include',
        });

        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
        } else if (response.status === 401) {
          console.warn('No hay sesión activa');
          setUser(null);
        } else {
          console.error('Error inesperado al verificar la sesión:', response.statusText);
        }
      } catch (error) {
        console.error('Error al verificar la sesión:', error);
      }
    };

    checkSession();
  }, [setUser]);

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/logout/', {
        method: 'POST',
        credentials: 'include',
      });

      if (response.ok) {
        setUser(null);
        if (onLogout) onLogout();
        window.location.href = '/login';
      } else {
        console.error('Error al cerrar sesión');
      }
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  const handleLinkClick = () => {
    setMenuOpen(false);
  };

  // Maneja el clic en la cabecera completa
  const handleHeaderClick = (e) => {
    // Evitar que el clic en el toggle del menú (o en los links) dispare la navegación
    if (
      !e.target.classList.contains('menu-toggle') &&
      !e.target.closest('.nav-menu') &&
      !e.target.closest('a')
    ) {
      window.location.href = '/';
    }
  };

  return (
    <header className="header" onClick={handleHeaderClick}>
      <div className="logo">
        {fontsLoaded ? (
          <>
            <p>fantas</p><p className="ia">IA</p>
          </>
        ) : (
          <div className="loading-text"></div>
        )}
        <img className="logoimg" src="/fantasIA.png" alt="Logo de fantasIA" />
      </div>

      <button
        className={`menu-toggle ${menuOpen ? 'open' : ''}`}
        onClick={toggleMenu}
        aria-label="Toggle navigation"
      >
        {menuOpen ? '✕' : '☰'}
      </button>

      <nav className={`nav-menu ${menuOpen ? 'open' : ''}`}>
        <img src="/fantasIA.png" alt="Logo de fantasIA" />
        <Link to="/" onClick={handleLinkClick}>INICIO</Link>
        {!user ? (
          <>
            <Link to="/login" onClick={handleLinkClick}>LOG IN</Link>
            <Link to="/register" onClick={handleLinkClick}>SIGN IN</Link>
            <Link to="/prediccion-comparacion-jugadores-laliga-fantasy" onClick={handleLinkClick}>COMPARA JUGADORES</Link>
            <Link to="/once-ideal-laliga-fantasy" onClick={handleLinkClick}>ONCE IDEAL DE ESTA JORNADA</Link>
            <Link to="/contacto-fantasIA" onClick={handleLinkClick}>CONTACTO</Link>
          </>
        ) : (
          <>
            <Link to="/" onClick={handleLogout} className="logout-button">
              LOG OUT
            </Link>
            <Link to="/prediccion-comparacion-jugadores-laliga-fantasy" onClick={handleLinkClick}>COMPARA JUGADORES</Link>
            <Link to="/once-ideal-laliga-fantasy" onClick={handleLinkClick}>ONCE IDEAL DE ESTA JORNADA</Link>
            <Link to="/contacto-fantasIA" onClick={handleLinkClick}>CONTACTO</Link>
          </>
        )}
      </nav>
    </header>
  );
};

export default Header;
