import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './NoticiasRecap.css';
import Header from '../components/Header';
import Footer from '../components/Footer';
import GoogleAd from './GoogleAd';

const NoticiasRecap = () => {
  const [noticias, setNoticias] = useState([]);
  const [paginaActual, setPaginaActual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const noticiasPorPagina = 10;

  useEffect(() => {
    const protocol = window.location.protocol; // Obtiene 'http:' o 'https:'
    const API_URL = `${protocol}//prediccionesfantasy.com`; // URL base dinámica

    fetch(`${API_URL}/api/noticias/?page=${paginaActual}&page_size=${noticiasPorPagina}`)
      .then((response) => response.json())
      .then((data) => {
        setNoticias(data.results);
        setTotalPaginas(Math.ceil(data.count / noticiasPorPagina));
      })
      .catch((error) => console.error('Error al cargar las noticias:', error));
  }, [paginaActual]);

  const manejarPaginaAnterior = () => {
    if (paginaActual > 1) setPaginaActual(paginaActual - 1);
  };

  const manejarPaginaSiguiente = () => {
    if (paginaActual < totalPaginas) setPaginaActual(paginaActual + 1);
  };

  return (
    <div className="noticias-recap-container">
      <Header />
      <h1 className="noticias-recap-title">Últimas Noticias</h1>

      <div className="noticias-recap-layout">
        {/* Anuncio lateral izquierdo */}
        <div className="ad-recap-lateral">
          <GoogleAd />
        </div>

        {/* Contenedor de noticias */}
        <div className="news-container-recap">
          {noticias.length === 0 ? (
            <p className="loading-text">Cargando noticias...</p>
          ) : (
            noticias.map((noticia) => (
              <Link
                key={noticia.id}
                to={`/noticia/${noticia.slug}`}
                className="news-item"
              >
                <div className="news-item-content">
                  <h2 className="news-title">{noticia.titulo}</h2>
                  <p className="news-date-recap">{noticia.fecha}</p>
                </div>
              </Link>
            ))
          )}

          {/* Botones de paginación */}
          <div className="pagination-buttons">
            <button
              onClick={manejarPaginaAnterior}
              disabled={paginaActual === 1}
              className="pagination-button"
            >
              Anterior
            </button>
            <span className="pagination-info">
              Página {paginaActual} de {totalPaginas}
            </span>
            <button
              onClick={manejarPaginaSiguiente}
              disabled={paginaActual === totalPaginas}
              className="pagination-button"
            >
              Siguiente
            </button>
          </div>
        </div>

        {/* Anuncio lateral derecho */}
        <div className="ad-recap-lateral">
          <GoogleAd />
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default NoticiasRecap;
