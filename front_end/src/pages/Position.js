import React, { useEffect, useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useParams } from 'react-router-dom';
import './Position.css';
import GoogleAd from './GoogleAd';

const positionMap = {
  'Delanteros': ['FW', 'LW', 'RW'],
  'Mediocentros': ['CM', 'DM', 'LM', 'RM', 'AM'],
  'Defensas': ['CB', 'LB', 'RB', 'FB', 'DF'],
  'Porteros': ['GK']
};

const colorProbMapping = {
  azul: 'Azul',
  verde: 'Verde',
  naranja: 'Naranja',
  rojo: 'Rojo'
};

const categoryNames = {
  azul: 'MVP',
  verde: 'Destacado',
  naranja: 'Irregular',
  rojo: 'Evitar'
};

// 🔍 Sanitizador de nombres de archivo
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

const PositionPage = () => {
  const { position } = useParams();
  const [categorizedPlayers, setCategorizedPlayers] = useState({
    azul: [],
    verde: [],
    naranja: [],
    rojo: []
  });
  const protocol = window.location.protocol; // Obtiene 'http:' o 'https:'
  const API_URL = `${protocol}//prediccionesfantasy.com`; // URL base dinámica

  useEffect(() => {
    fetch(`${API_URL}/api/jugadores/`)
      .then((response) => response.json())
      .then((data) => {
        const targetPositions = positionMap[position] || [];
        const filteredPlayers = data.filter(player => targetPositions.includes(player.Posicion));

        const categories = {
          azul: [],
          verde: [],
          naranja: [],
          rojo: []
        };

        const usedPlayers = new Set();

        // Asignar jugadores a la mejor categoría disponible
        Object.keys(colorProbMapping).forEach(color => {
          const colorField = colorProbMapping[color];

          let playersOfColor = filteredPlayers
            .filter(player => player[colorField] >= 10 && !usedPlayers.has(player.Nombre))
            .sort((a, b) => b[colorField] - a[colorField])
            .slice(0, 12);

          playersOfColor.forEach(player => usedPlayers.add(player.Nombre));
          categories[color] = playersOfColor;
        });

        // Completar categorías que tienen menos de 5 jugadores con los de menor puntuación
        Object.keys(categories).forEach(color => {
          if (categories[color].length < 5) {
            const remainingPlayers = filteredPlayers
              .filter(player => !usedPlayers.has(player.Nombre))
              .sort((a, b) => a.Puntuacion - b.Puntuacion)
              .slice(0, 5 - categories[color].length);

            remainingPlayers.forEach(player => usedPlayers.add(player.Nombre));
            categories[color] = [...categories[color], ...remainingPlayers];
          }
        });

        setCategorizedPlayers(categories);
      })
      .catch((error) => {
        console.error('Error al cargar los jugadores:', error);
      });
  }, [position]);

  return (
    <div>
      <Header />
      <div className="position-container position-layout">
        <h1>{position}</h1>
        <GoogleAd/>
        {Object.entries(categorizedPlayers).map(([color, players]) => (
          <div>
          <div key={color} className={`position-category-box ${color}`}>
            <h3>{categoryNames[color]}</h3>
            <div className="position-player-list">
              {players.length > 0 ? (
                players.map((player, index) => (
                  <div key={index} className="position-player-card">
                    <img
                      src={`/Players/${sanitizeFileName(player.Nombre)}.png`}
                      alt={player.Nombre}
                      className="position-player-image"
                      onError={(e) => (e.target.src = '/Players/unknown.svg')}
                    />
                    <p>{player.Nombre}</p>
                  </div>
                ))
              ) : (
                <p className="no-players-message">No hay jugadores en esta categoría.</p>
              )}
            </div>
            
          </div>
          
          </div>
        ))}
        
        <GoogleAd/>
      </div>
      <Footer />
    </div>
  );
};

export default PositionPage;
