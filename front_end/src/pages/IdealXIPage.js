import React, { useEffect, useState } from 'react';
import './IdealXIPage.css';
import Footer from '../components/Footer';
import Header from '../components/Header';
import { useUser } from '../context/UserContext';
import GoogleAd from './GoogleAd';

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

const positionMap = {
  defensores: ['CB', 'LB', 'RB', 'FB', 'DF'],
  mediocentros: ['CM', 'DM', 'LM', 'RM', 'AM'],
  delanteros: ['FW', 'LW', 'RW']
};

const IdealXIPage = () => {
  const [idealXI, setIdealXI] = useState({
    defensores: [],
    mediocentros: [],
    delanteros: [],
    portero: null
  });
  const { user } = useUser();
  const protocol = window.location.protocol; // Obtiene 'http:' o 'https:'
  const API_URL = `${protocol}//prediccionesfantasy.com`; // URL base dinámica

  useEffect(() => {
    fetch(`${API_URL}/api/jugadores`)
      .then((response) => response.json())
      .then((data) => {
        const portero = data
          .filter(player => player.Posicion === 'GK')
          .sort((a, b) => b.Prediccion - a.Prediccion)[0];

        const defensores = data
          .filter(player => positionMap.defensores.includes(player.Posicion))
          .sort((a, b) => b.Prediccion - a.Prediccion)
          .slice(0, 4);

        const mediocentros = data
          .filter(player => positionMap.mediocentros.includes(player.Posicion))
          .sort((a, b) => b.Prediccion - a.Prediccion)
          .slice(0, 3);

        const delanteros = data
          .filter(player => positionMap.delanteros.includes(player.Posicion))
          .sort((a, b) => b.Prediccion - a.Prediccion)
          .slice(0, 3);

        setIdealXI({
          portero,
          defensores,
          mediocentros,
          delanteros
        });

        
      })
      .catch((error) => {
        console.error('Error al cargar los jugadores:', error);
      });
  }, []);

  return (
    
    <div className="idealxi-page">
      
      <Header />

      
        <div className={`idealxi-container ${!user ? 'blureado' : ''}`}>
          
          <h1 className="idealxi-title"><p>11 Ideal ⭐</p></h1>
          
          <div className="field">
            <div className="row delanteros">
              {idealXI.delanteros.map(player => (
                <div key={player.Nombre} className="player-card">
                  <img
                    src={`/Players/${sanitizeFileName(player.Nombre)}.png`}
                    alt={player.Nombre}
                    onError={(e) => (e.target.src = '/Players/unknown.svg')}
                  />
                  <p>{player.Nombre}</p>
                </div>
              ))}
            </div>
            <div className="row mediocentros">
              {idealXI.mediocentros.map(player => (
                <div key={player.Nombre} className="player-card">
                  <img
                    src={`/Players/${sanitizeFileName(player.Nombre)}.png`}
                    alt={player.Nombre}
                    onError={(e) => (e.target.src = '/Players/unknown.svg')}
                  />
                  <p>{player.Nombre}</p>
                </div>
              ))}
            </div>
            <div className="row defensores">
              {idealXI.defensores.map(player => (
                <div key={player.Nombre} className="player-card">
                  <img
                    src={`/Players/${sanitizeFileName(player.Nombre)}.png`}
                    alt={player.Nombre}
                    onError={(e) => (e.target.src = '/Players/unknown.svg')}
                  />
                  <p>{player.Nombre}</p>
                </div>
              ))}
            </div>
            <div className="row portero">
              {idealXI.portero && (
                <div className="player-card">
                  <img
                    src={`/Players/${sanitizeFileName(idealXI.portero.Nombre)}.png`}
                    alt={idealXI.portero.Nombre}
                    onError={(e) => (e.target.src = '/Players/unknown.svg')}
                  />
                  <p>{idealXI.portero.Nombre}</p>
                </div>
              )}
            </div>
            
          </div>
          
        </div>
      

      {!user && <div className="overlay">Debes registrarte para acceder a este contenido</div>}
      
      <Footer />
    </div>
  );
};

export default IdealXIPage;
