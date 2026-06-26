import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import './NoticiasDetalle.css';
import Header from '../components/Header';
import Footer from '../components/Footer';
import GoogleAd from './GoogleAd';

const NoticiaDetalle = () => {
  const { slug } = useParams();
  const [noticia, setNoticia] = useState(null);

  useEffect(() => {
    const protocol = window.location.protocol; // Obtiene 'http:' o 'https:'
    const API_URL = `${protocol}//prediccionesfantasy.com`; // URL base dinámica

    fetch(`${API_URL}/api/noticia/${slug}`)
      .then((response) => response.json())
      .then((data) => setNoticia(data))
      .catch((error) => console.error('Error al cargar la noticia:', error));
  }, [slug]);

  if (!noticia) {
    return (
      <div className="loading-container">
        <Header />
        <p className="loading-text">Cargando noticia...</p>
        <Footer />
      </div>
    );
  }

  return (
    <div className="noticia-detalle-container">
      <Helmet>
        <title>{noticia.titulo || 'Noticia'} - Predicciones Fantasy</title>
        <meta name="description" content={noticia.intro || ''} />
        <meta name="keywords" content={`LaLiga Fantasy, predicción, puntos, ${noticia.titulo || ''}`} />
        <meta property="og:title" content={noticia.titulo || ''} />
        <meta property="og:description" content={noticia.intro || ''} />
        <meta property="og:image" content={`/noticias/${noticia.key || 'default'}.png`} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={`https://prediccionesfantasy.com/noticia/${slug}`} />
      </Helmet>

      <Header />

      <div className="noticia-detalle-layout">
        {/* Anuncio lateral izquierdo */}
        <div className="ad-lateral">
          <GoogleAd />
        </div>

        {/* Contenido de la noticia */}
        <div className="noticia-div">
          <h1>{noticia.titulo}</h1>
          <GoogleAd />
          <p className="noticia-intro"><strong>{noticia.intro}</strong></p>
          <div className="image-container">
            <img 
              src={`/noticias/${noticia.key || 'default'}.png`} 
              alt={noticia.titulo} 
              title={noticia.titulo}
              className="news-image-detail" 
            />
          </div>
          <p className="noticia-fecha">📅 {noticia.fecha}</p>
          <p className="noticia-texto" dangerouslySetInnerHTML={{ __html: noticia.texto }}></p>
          <GoogleAd />
        </div>

        {/* Anuncio lateral derecho */}
        <div className="ad-lateral">
          <GoogleAd />
        </div>
      </div>

      {/* Datos estructurados para Google News */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          "headline": noticia.titulo,
          "image": [`https://prediccionesfantasy.com/noticias/${noticia.key || 'default'}.png`],
          "datePublished": noticia.fecha,
          "dateModified": noticia.fecha,
          "author": { "@type": "Organization", "name": "Predicciones Fantasy" },
          "publisher": {
            "@type": "Organization",
            "name": "Predicciones Fantasy",
            "logo": { "@type": "ImageObject", "url": "https://prediccionesfantasy.com/logo.png" }
          }
        })}
      </script>

      <Footer />
    </div>
  );
};

export default NoticiaDetalle;
