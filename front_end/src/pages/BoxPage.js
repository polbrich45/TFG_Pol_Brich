// BoxPage.js
import React, { useEffect, useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useParams } from 'react-router-dom';
import './BoxPage.css';
import GoogleAd from './GoogleAd';

const suppressImgError = () => {
  const originalConsoleError = console.error;
  console.error = (...args) => {
    const msg = args[0];
    if (typeof msg === 'string' && msg.includes('GET') && msg.includes('/Players/')) {
      return; // Silencia solo si es un string con esos valores
    }
    originalConsoleError(...args);
  };
};

suppressImgError();
const deslugifyTeam = (slug = '') => {
  return slug
    .replace(/-/g, ' '); // Reemplaza '-' por espacio, si quieres capitalizar luego
};

const getLogoPath = (equipo) => {
  if (!equipo) return '/Equipos/default.png';
  const sanitizedEquipo = equipo
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '_');
  return `/Equipos/${sanitizedEquipo}.png`;
};

const sanitizeFileName = (name) => {
  // Mapa de tildes, eñes, etc.
  const accentsMap = {
    'á': 'a', 'à': 'a', 'ä': 'a', 'â': 'a', 'ã': 'a', 'å': 'a', 'ā': 'a', 'ă': 'a', 'ą': 'a',
    'Á': 'A', 'À': 'A', 'Ä': 'A', 'Â': 'A', 'Ã': 'A', 'Å': 'A', 'Ā': 'A', 'Ă': 'A', 'Ą': 'A',
  
    'é': 'e', 'è': 'e', 'ë': 'e', 'ê': 'e', 'ē': 'e', 'ĕ': 'e', 'ė': 'e', 'ę': 'e', 'ě': 'e',
    'É': 'E', 'È': 'E', 'Ë': 'E', 'Ê': 'E', 'Ē': 'E', 'Ĕ': 'E', 'Ė': 'E', 'Ę': 'E', 'Ě': 'E',
  
    'í': 'i', 'ì': 'i', 'ï': 'i', 'î': 'i', 'ĩ': 'i', 'ī': 'i', 'ĭ': 'i', 'į': 'i', 'ı': 'i',
    'Í': 'I', 'Ì': 'I', 'Ï': 'I', 'Î': 'I', 'Ĩ': 'I', 'Ī': 'I', 'Ĭ': 'I', 'Į': 'I', 'İ': 'I',
  
    'ó': 'o', 'ò': 'o', 'ö': 'o', 'ô': 'o', 'õ': 'o', 'ø': 'o', 'ō': 'o', 'ŏ': 'o', 'ő': 'o',
    'Ó': 'O', 'Ò': 'O', 'Ö': 'O', 'Ô': 'O', 'Õ': 'O', 'Ø': 'O', 'Ō': 'O', 'Ŏ': 'O', 'Ő': 'O',
  
    'ú': 'u', 'ù': 'u', 'ü': 'u', 'û': 'u', 'ũ': 'u', 'ū': 'u', 'ŭ': 'u', 'ů': 'u', 'ű': 'u',
    'Ú': 'U', 'Ù': 'U', 'Ü': 'U', 'Û': 'U', 'Ũ': 'U', 'Ū': 'U', 'Ŭ': 'U', 'Ů': 'U', 'Ű': 'U',
  
    'ñ': 'n', 'ń': 'n', 'ň': 'n', 'ņ': 'n', 'ŉ': 'n',
    'Ñ': 'N', 'Ń': 'N', 'Ň': 'N', 'Ņ': 'N', 'ŉ': 'N',
  
    'ç': 'c', 'ć': 'c', 'č': 'c', 'ĉ': 'c', 'ċ': 'c',
    'Ç': 'C', 'Ć': 'C', 'Č': 'C', 'Ĉ': 'C', 'Ċ': 'C',
  
    'ğ': 'g', 'Ğ': 'G', // 🔥 CORREGIDO para turco
    'ı': 'i', 'İ': 'I', // 🔥 CORREGIDO para turco (sin punto)
    'ş': 's', 'Ş': 'S', // 🔥 Soporte para turco
  
    'ł': 'l', 'ľ': 'l', 'ļ': 'l', 'ŀ': 'l',
    'Ł': 'L', 'Ľ': 'L', 'Ļ': 'L', 'Ŀ': 'L',
  
    'đ': 'd', 'ď': 'd', 'ð': 'd',
    'Đ': 'D', 'Ď': 'D', 'Ð': 'D',
  
    'ř': 'r', 'ŕ': 'r', 'ŗ': 'r',
    'Ř': 'R', 'Ŕ': 'R', 'Ŗ': 'R',
  
    'ś': 's', 'š': 's', 'ş': 's', 'ŝ': 's',
    'Ś': 'S', 'Š': 'S', 'Ş': 'S', 'Ŝ': 'S',
  
    'ț': 't', 'ţ': 't', 'ť': 't', 'ŧ': 't',
    'Ț': 'T', 'Ţ': 'T', 'Ť': 'T', 'Ŧ': 'T',
  
    'ž': 'z', 'ź': 'z', 'ż': 'z',
    'Ž': 'Z', 'Ź': 'Z', 'Ż': 'Z',
  
    'þ': 'th', 'Þ': 'Th',
    'æ': 'ae', 'Æ': 'AE',
    'œ': 'oe', 'Œ': 'OE',
    'ß': 'ss'
  }
  return name
    .split('')
    .map(char => accentsMap[char] || char)
    .join('')
    .replace(/\s+/g, '_');
};

const BoxPage = () => {
  // En la ruta: /jornadaLaLigaFantasy/Real-Madrid-vs-FC-Barcelona
  // Recibimos un solo parámetro => "Real-Madrid-vs-FC-Barcelona"
  const { equipos } = useParams();

  // Partimos en 2 => ["Real-Madrid", "FC-Barcelona"]
  const [equipo1Slug, equipo2Slug] = equipos.split('-vs-');

  // "Deslugificamos" cada uno
  const equipo1 = deslugifyTeam(equipo1Slug);
  const equipo2 = deslugifyTeam(equipo2Slug);

  const [jugadoresEquipo1, setJugadoresEquipo1] = useState([]);
  const [jugadoresEquipo2, setJugadoresEquipo2] = useState([]);
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const [jornada, setJornada] = useState('');

  useEffect(() => {
    const fetchDatos = async () => {
      try {
        const protocol = window.location.protocol; // Obtiene 'http:' o 'https:'
        const API_URL = `${protocol}//prediccionesfantasy.com`; // URL base dinámica

        const [jugadoresRes, jornadaRes] = await Promise.all([
          fetch(`${API_URL}/api/jugadores`),
          fetch(`${API_URL}/api/partidos`)
        ]);

        if (!jugadoresRes.ok) throw new Error(`Error en jugadores: ${jugadoresRes.status}`);
        if (!jornadaRes.ok) throw new Error(`Error en jornada: ${jornadaRes.status}`);

        const jugadoresData = await jugadoresRes.json();
        const jornadaData = await jornadaRes.json();

        setJugadoresEquipo1(jugadoresData.filter(j => j.Equipo === equipo1).sort((a, b) => a.Numero - b.Numero));
        setJugadoresEquipo2(jugadoresData.filter(j => j.Equipo === equipo2).sort((a, b) => a.Numero - b.Numero));
        setJornada(jornadaData[0].jornada);
      } catch (error) {
        console.error('Error al cargar los datos:', error);
      }
    };

    fetchDatos();
  }, [equipo1, equipo2]);
  const toggleDisclaimer = () => {
    setShowDisclaimer(!showDisclaimer);
  };

  const equipo1Logo = getLogoPath(equipo1);
  const equipo2Logo = getLogoPath(equipo2);

  return (
    <div className="box-page-layout">
      <Header />

      <div className={`rubrica ${showDisclaimer ? 'open' : ''}`} onClick={toggleDisclaimer}>
        <div className="rubrica-title">
          <span className="arrow">
            {showDisclaimer ? (
              <img src="/cross_tick/arrow.svg" className="arrow-icon" alt="arrow up" />
            ) : (
              <img src="/cross_tick/arrow.svg" className="arrow-icon" alt="arrow down" />
            )}
          </span>
        </div>
        {showDisclaimer && (
          <div className="rubrica-content">
            <p className="disclaimer-text">
              *Las predicciones se realizan tomando en cuenta múltiples factores, incluyendo los minutos jugados, el estado de forma del jugador, y el nivel del equipo contrario. No obstante, estas predicciones no consideran eventos muy aleatorios, como decisiones específicas del entrenador de dar descanso al jugador o no alinearlo por razones inesperadas.<br />
              Este sistema sugiere alinear al jugador si estima que, bajo las condiciones actuales, podría puntuar al menos 4 puntos en el próximo partido.
            </p>
          </div>
        )}
      </div>

      <div className="box-page-content">
        <GoogleAd/>

        {/* Predicciones equipo 1 */}
        <div className="box-item">
          
          <div className="team-header">
            <h2>Predicciones {equipo1} J{jornada}</h2>
            <img src={equipo1Logo} alt={`${equipo1} Logo`} className="team-logo-title" />
          </div>

          <select
            className="orden-select"
            onChange={(e) => {
              const criterio = e.target.value;
              setJugadoresEquipo1((prev) =>
                [...prev].sort((a, b) =>
                  criterio === 'prediccion'
                    ? b.Prediccion - a.Prediccion // Orden desc
                    : a.Numero - b.Numero        // Orden asc por dorsal
                )
              );
            }}
          >
            <option value="dorsal">Ordenar por Dorsal</option>
            <option value="prediccion">Ordenar por Predicción</option>
          </select>

          <table className="jugadores-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th className="header-rojo">-0pts</th>
                <th className="header-naranja">0-4pts</th>
                <th className="header-verde">4-8pts</th>
                <th className="header-azul">+8pts</th>
                <th>Alinear</th>
              </tr>
            </thead>
            <tbody>
              {jugadoresEquipo1.length > 0 ? (
                jugadoresEquipo1.map((jugador, index) => (
                  <tr key={index}>
                    <td>
                    <img 
                      src={`/Players/${sanitizeFileName(jugador.Nombre)}.png`}
                      alt={jugador.Nombre}
                      className="player-image"
                      onError={(e) => {
                        e.target.src = '/Players/unknown.svg'; // Cambia la fuente a una imagen por defecto
                        e.target.onerror = null; // Evita un bucle infinito si la imagen fallback no existe
                      }} 
                    />

                      {jugador.Nombre}{' '}
                      <span className="dorsal">{jugador.Dorsal}</span>
                    </td>
                    <td><p className="rojo">{jugador.Rojo}%</p></td>
                    <td><p className="naranja">{jugador.Naranja}%</p></td>
                    <td><p className="verde">{jugador.Verde}%</p></td>
                    <td><p className="azul">{jugador.Azul}%</p></td>
                    <td>
                      {jugador.Alinear === 'Sí' ? (
                        <img src="/cross_tick/tick.svg" className="tick-icon" alt="ALINEAR" />
                      ) : (
                        <img src="/cross_tick/cross.svg" className="cross-icon" alt="NO ALINEAR" />
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                <td colSpan="7" className="loading-container">
                  <div className="loading-spinner"></div>
                </td>
              </tr>
              )}
            </tbody>
          </table>
        </div>

        <GoogleAd/>

        {/* Predicciones equipo 2 */}
        <div className="box-item">
          <div className="team-header">
            <h2>Predicciones {equipo2} J{jornada}</h2>
            <img src={equipo2Logo} alt={`${equipo2} Logo`} className="team-logo-title" />
          </div>

          <select
            className="orden-select"
            onChange={(e) => {
              const criterio = e.target.value;
              setJugadoresEquipo2((prev) =>
                [...prev].sort((a, b) =>
                  criterio === 'prediccion'
                    ? b.Prediccion - a.Prediccion
                    : a.Numero - b.Numero
                )
              );
            }}
          >
            <option value="dorsal">Ordenar por Dorsal</option>
            <option value="prediccion">Ordenar por Predicción</option>
          </select>
          <table className="jugadores-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th className="header-rojo">-0pts</th>
                <th className="header-naranja">0-4pts</th>
                <th className="header-verde">4-8pts</th>
                <th className="header-azul">+8pts</th>
                <th>Alinear</th>
              </tr>
            </thead>
            <tbody>
              {jugadoresEquipo2.length > 0 ? (
                jugadoresEquipo2.map((jugador, index) => (
                  <tr key={index}>
                    <td>
                      <img
                        src={`/Players/${sanitizeFileName(jugador.Nombre)}.png`}
                        alt={jugador.Nombre}
                        className="player-image"
                        onError={(e) => e.target.src = '/Players/unknown.svg'} 
                      />
                      {jugador.Nombre}{' '}
                      <span className="dorsal">{jugador.Dorsal}</span>
                    </td>
                    <td><p className="rojo">{jugador.Rojo}%</p></td>
                    <td><p className="naranja">{jugador.Naranja}%</p></td>
                    <td><p className="verde">{jugador.Verde}%</p></td>
                    <td><p className="azul">{jugador.Azul}%</p></td>
                    <td>
                      {jugador.Alinear === 'Sí' ? (
                        <img src="/cross_tick/tick.svg" className="tick-icon" alt="ALINEAR" />
                      ) : (
                        <img src="/cross_tick/cross.svg" className="cross-icon" alt="NO ALINEAR" />
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                <td colSpan="7" className="loading-container">
                  <div className="loading-spinner"></div>
                </td>
              </tr>
              )}
            </tbody>
          </table>
        </div>

        <GoogleAd/>
      </div>

      <Footer />
    </div>
  );
};

export default BoxPage;
