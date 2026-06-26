import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './NoticiasPage.css';

const NoticiasPage = () => {
  const navigate = useNavigate();
  const [noticias, setNoticias] = useState([]);
  const [pagina, setPagina] = useState(1);

  useEffect(() => {
    const protocol = window.location.protocol; // Obtiene 'http:' o 'https:'
    const API_URL = `${protocol}//prediccionesfantasy.com`; // URL base dinámica

    fetch(`${API_URL}/api/noticias/?page=${pagina}`)
      .then((response) => response.json())
      .then((data) => setNoticias(data))
      .catch((error) => console.error('Error al cargar las noticias:', error));
  }, [pagina]);

  const navigateToNews = (titulo) => {
    const titleSlug = titulo.replace(/\s+/g, '-').toLowerCase();
    navigate(`/noticia/${titleSlug}`);
  };

  return (
    <div className="news-page-container">
      <h1>Todas las Noticias</h1>
      <div className="news-grid">
        {noticias.length > 0 ? (
          noticias.map((noticia, index) => (
            <div key={index} className="news-card" onClick={() => navigateToNews(noticia.titulo)}>
            <img src={`/noticias/${noticia.key}.png`}  alt={noticia.titulo} className="news-image" />
              <h3>{noticia.titulo}</h3>
              <p>{noticia.texto.slice(0, 150)}...</p>
              <span>{noticia.fecha}</span>
            </div>
          ))
        ) : (
          <p>No hay noticias disponibles.</p>
        )}
      </div>
      
    </div>
  );
};

export default NoticiasPage;
