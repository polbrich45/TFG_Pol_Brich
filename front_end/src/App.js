import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import './App.css';
import GoogleAd from './pages/GoogleAd';
import './pages/NoticiasPage';

// Función “slugify” simple: quita espacios, acentos opcional
const slugifyTeam = (teamName = '') => {
  return teamName.replace(/\s+/g, '-');
};

const normalizeName = (name) => {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '_');
};

const getLogoPath = (equipo) => {
  if (!equipo) return '';
  const sanitizedEquipo = normalizeName(equipo);
  return `/Equipos/${sanitizedEquipo}.png`;
};

const Box = ({ equipo1, equipo2, onClick }) => {
  const equipo1LogoPng = getLogoPath(equipo1);
  const equipo2LogoPng = getLogoPath(equipo2);

  return (
    <div className="box" onClick={onClick}>
      <div className="logo-vs-logo">
        <img
          src={equipo1LogoPng}
          alt={`${equipo1 || 'Equipo desconocido'} Logo`}
          onError={(e) => (e.target.src = 'https://via.placeholder.com/50?text=No+Image')}
          className="team-logo"
        />
        <img src="/Equipos/LaLiga.webp" alt="Logo de La Liga" className="vs-logo" />
        <img
          src={equipo2LogoPng}
          alt={`${equipo2 || 'Equipo desconocido'} Logo`}
          onError={(e) => (e.target.src = 'https://via.placeholder.com/50?text=No+Image')}
          className="team-logo"
        />
      </div>
    </div>
  );
};
const NewsCard = ({ id, title, date, onClick }) => {
  return (
        <div className="news-card" onClick={onClick}>
      <div className="news-image-container">
        <img
          src={`/noticias/${id}.png`}
          alt={title}
          className="news-image"
        />
        <span className="news-date">{date}</span>
      </div>
      <div className="news-content">
        <h3 className="news-title">{title}</h3>
        {/* Opcional: Puedes agregar más contenido o un news-bar aquí */}
      </div>
    </div>
  );
};





function App() {
  const navigate = useNavigate();
  const [partidos, setPartidos] = useState([]);
  const [jornada, setJornada] = useState(null);
  const [showBoxes, setShowBoxes] = useState(true);
  const [noticias, setNoticias] = useState([]);

  useEffect(() => {
    const protocol = window.location.protocol; // Obtiene 'http:' o 'https:'
    const API_URL = `${protocol}//prediccionesfantasy.com`; // URL base dinámica

    // Cargar partidos
    fetch(`${API_URL}/api/partidos/`)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Error al cargar los partidos');
        }
        return response.json();
      })
      .then((data) => {
        if (data.length > 0) {
          setPartidos(data[0].partidos);
          setJornada(data[0].jornada);
        }
      })
      .catch((error) => console.error('Error al cargar los partidos:', error));

    // Cargar noticias desde la base de datos
    // Cargar noticias desde la base de datos
    fetch(`${API_URL}/api/noticias/?page=1`)
    .then((response) => {
      if (!response.ok) {
        throw new Error('Error al cargar las noticias');
      }
      return response.json();
    })
    .then((data) => {
      setNoticias(data.results.slice(0, 6)); // ✅ Accede correctamente a los resultados
    })
    .catch((error) => console.error('Error al cargar las noticias:', error));

  }, []);

  const navigateToBoxPage = (equipo1, equipo2) => {
    const equipo1Slug = slugifyTeam(equipo1);
    const equipo2Slug = slugifyTeam(equipo2);
    const url = `/jornadaLaLigaFantasy/${equipo1Slug}-vs-${equipo2Slug}`;
    navigate(url);
  };

  const navigateToPosition = (position) => {
    navigate(`/top-tier-laliga-fantasy/${position}`);
  };

  const navigateToIdealXI = () => {
    navigate(`/tu-mejor-once-laliga-fantasy`);
  };

  const navigateToCompare = () => {
    navigate(`/prediccion-comparacion-jugadores-laliga-fantasy`);
  };

  const handleTitleClick = () => {
    setShowBoxes(!showBoxes);
  };

  const navigateToNews = (slug) => {
    navigate(`/noticia/${slug}`);
  };
  
  
  return (
    <div className="container">
      <Header />
      <div className="main-featured-box">
        <h1 className="featured-title" onClick={handleTitleClick}>
          Guía Laliga Fantasy
        </h1>
      </div>

      {showBoxes && (
        <div className="clickable-boxes">
          <div className="clickable-square" onClick={() => navigateToPosition('Delanteros')}>
            <img src="/Clickable/striker.svg" alt="Icono de Delanteros" />
            <p>Delanteros</p>
          </div>
          <div className="clickable-square" onClick={() => navigateToPosition('Mediocentros')}>
            <img src="/Clickable/midfielder.svg" alt="Icono de Mediocentros" />
            <p>Mediocentros</p>
          </div>
          <div className="clickable-square" onClick={() => navigateToPosition('Defensas')}>
            <img src="/Clickable/defender.svg" alt="Icono de Defensas" />
            <p>Defensas</p>
          </div>
          <div className="clickable-square" onClick={() => navigateToPosition('Porteros')}>
            <img src="/Clickable/goalkeeper.svg" alt="Icono de Porteros" />
            <p>Porteros</p>
          </div>
          <div className="clickable-square" onClick={navigateToCompare}>
            <img src="/Clickable/stats-1370-svgrepo-com.svg" alt="Icono del 11 Ideal" />
            <p>Comparar</p>
          </div>
          <div className="clickable-square" onClick={navigateToIdealXI}>
            <img src="/Clickable/trophy.svg" alt="Icono del 11 Ideal" />
            <p> Tu 11 Ideal ⭐</p>
          </div>
        </div>
      )}


      <div className="centralcontent-title">
        <h2 className="predictions-title">
          Predicciones Laliga Fantasy jornada <span className="num_jornada">{jornada || '...'}</span>
        </h2>
      </div>

      <div className="main-layout">
        <GoogleAd />
        <div className="central-content">
          {partidos.length > 0 ? (
            partidos.map((partido, index) => (
              <Box
                key={index}
                equipo1={partido.equipo1}
                equipo2={partido.equipo2}
                onClick={() => navigateToBoxPage(partido.equipo1, partido.equipo2)}
              />
            ))
          ) : (
            <div className="loading-container">
              <div className="loading-spinner"></div>
            </div>
          )}
        </div>
        <GoogleAd />
      </div>
      {/* Sección de Noticias */}
      <div className="news-section">
        <h2 className="news-bar">Últimas noticias</h2>
        <div className="news-container">
          {noticias.length > 0 ? (
            noticias.map((noticia) => (
              <NewsCard
              id={noticia.key} // Pasa el identificador con el nombre "id"
              key={noticia.key} // Sigue usando "key" para el renderizado de React
              title={noticia.titulo}
              date={noticia.fecha}
              slug={noticia.slug}
              onClick={() => navigateToNews(noticia.slug) }
            />
            ))
          ) : (
            <p className="no-news">No hay noticias disponibles.</p>
          )}
        </div>
      </div>

      
      <GoogleAd />
      <Footer />
    </div>
  );
}

export default App;
