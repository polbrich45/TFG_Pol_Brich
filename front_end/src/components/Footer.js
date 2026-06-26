// Footer.js
import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-nav">
        <Link to="/">INICIO</Link>
        <Link to="/noticia-fantasia-laliga-fantasy">NOTICIAS</Link>
        <Link to="/quienes-somos">QUIÉNES SOMOS</Link>
        <Link to="/que-predecimos">QUÉ PREDECIMOS</Link>
        <Link to="/contacto-fantasIA">CONTACTO</Link>
      </div>
      <div className="footer-info">
        <p>Todos los derechos reservados</p>
        <Link to="/politica-privacidad">Política de Privacidad</Link>
        <p>© 2025 fantasIA</p>
      </div>
    </footer>
  );
};

export default Footer;
