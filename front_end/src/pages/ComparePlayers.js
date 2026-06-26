import React, { useState, useEffect, useRef } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import "./ComparePlayers.css";
import GoogleAd from "./GoogleAd";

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

const ComparePlayers = () => {
  const [jugadores, setJugadores] = useState([]);
  const [busqueda1, setBusqueda1] = useState("");
  const [busqueda2, setBusqueda2] = useState("");
  const [jugador1, setJugador1] = useState(null);
  const [jugador2, setJugador2] = useState(null);
  const [sugerencias1, setSugerencias1] = useState([]);
  const [sugerencias2, setSugerencias2] = useState([]);
  const [highlightWinner, setHighlightWinner] = useState(null);
  const [showRubrica, setShowRubrica] = useState(false);

  const ref1 = useRef(null);
  const ref2 = useRef(null);

  useEffect(() => {
    const fetchJugadores = async () => {
      try {
        const protocol = window.location.protocol; // Obtiene 'http:' o 'https:'
        const API_URL = `${protocol}//prediccionesfantasy.com`; // URL base dinámica
        const response = await fetch(`${API_URL}/api/jugadores`);
        if (!response.ok) throw new Error("Error al cargar los jugadores");
        const data = await response.json();
        setJugadores(data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchJugadores();
  }, []);

  const filtrarSugerencias = (texto) => {
    return jugadores.filter((j) => j.Nombre.toLowerCase().includes(texto.toLowerCase())).slice(0, 5);
  };

  const seleccionarJugador = (nombre, setJugador, setBusqueda, setSugerencias) => {
    const jugadorSeleccionado = jugadores.find((j) => j.Nombre.toLowerCase() === nombre.toLowerCase());
    if (jugadorSeleccionado) {
      setJugador(jugadorSeleccionado);
      setBusqueda(jugadorSeleccionado.Nombre);
      setSugerencias([]);
    }
  };

  const limpiarBusqueda = (setBusqueda, setJugador, setSugerencias) => {
    setBusqueda("");
    setJugador(null);
    setSugerencias([]);
    setHighlightWinner(null);
  };

  useEffect(() => {
    const handleClickFuera = (event) => {
      if (ref1.current && !ref1.current.contains(event.target)) setSugerencias1([]);
      if (ref2.current && !ref2.current.contains(event.target)) setSugerencias2([]);
    };

    document.addEventListener("click", handleClickFuera);
    return () => document.removeEventListener("click", handleClickFuera);
  }, []);

  const handleComparar = () => {
    if (jugador1 && jugador2) {
      const prediccion1 = jugador1.Prediccion;
      const prediccion2 = jugador2.Prediccion;

      if (prediccion1 > prediccion2) {
        setHighlightWinner(1);
      } else if (prediccion2 > prediccion1) {
        setHighlightWinner(2);
      } else {
        setHighlightWinner(0);
      }
    }
  };

  return (
    <div className="page-container">
      <Header />
      
      
      <div className="compare-page">
      <h2>Comparar Jugadores</h2>
      <GoogleAd/>
      <div className="rubrica-container">
              <button
                className="rubrica-btn"
                onClick={() => setShowRubrica(!showRubrica)}
              >
                {showRubrica ? "Ocultar Rúbrica" : "Mostrar Rúbrica"}
                <span className={`arrow-icon ${showRubrica ? "open" : ""}`}>▼</span>
              </button>
              {showRubrica && (
                <div className="rubrica-content">
                  <table>
                    <thead>
                      <tr>
                        <th className="header-rojo">-0pts</th>
                        <th className="header-naranja">0-4pts</th>
                        <th className="header-verde">4-8pts</th>
                        <th className="header-azul">+8pts</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Mal rendimiento</td>
                        <td>Rendimiento medio</td>
                        <td>Buen rendimiento</td>
                        <td>Rendimiento excelente</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </div>
        <div className="compare-container">
          
          <div className="players-container">
            {/* Box del Jugador 1 */}
            <div
              className={`player-box ${!jugador1 ? '' : 
                highlightWinner === null ? '' : 
                highlightWinner === 1 ? 'winner' : 'loser'
              }`}
              ref={ref1}
            >
              <div className="input-container">
                <input
                  type="text"
                  placeholder="Buscar Jugador 1"
                  value={busqueda1}
                  onChange={(e) => {
                    setBusqueda1(e.target.value);
                    setSugerencias1(filtrarSugerencias(e.target.value));
                  }}
                  disabled={jugador1 !== null}
                />
                {busqueda1 && (
                  <button
                    className="clear-btn"
                    onClick={() => limpiarBusqueda(setBusqueda1, setJugador1, setSugerencias1)}
                  >
                    ✖
                  </button>
                )}
              </div>
              {sugerencias1.length > 0 && (
                <ul className="suggestions">
                  {sugerencias1.map((j, i) => (
                    <li
                      key={i}
                      onMouseDown={() => seleccionarJugador(j.Nombre, setJugador1, setBusqueda1, setSugerencias1)}
                    >
                      {j.Nombre}
                    </li>
                  ))}
                </ul>
              )}
              {jugador1 && (
                <div className="player-info">
                  <img
                    src={`/Players/${sanitizeFileName(jugador1.Nombre)}.png`}
                    alt={jugador1.Nombre}
                    className="player-image"
                    onError={(e) => {
                      e.target.src = "/Players/unknown.svg";
                      e.target.onerror = null;
                    }}
                  />
                  <h3>{jugador1.Nombre}</h3>
                  <div className="stats">
                    {["Rojo", "Naranja", "Verde", "Azul"].map((color) => (
                      <div key={color} className="stat-bar-container">
                        <div
                          className="probability-bar"
                          style={{
                            height: `${10 + jugador1[color] * 1.2}%`,
                            background: `var(--${color.toLowerCase()})`,
                          }}
                        />
                        <span>{color}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            

            {/* Box del Jugador 2 */}
            <div
              className={`player-box ${!jugador2 ? '' : 
                highlightWinner === null ? '' : 
                highlightWinner === 2 ? 'winner' : 'loser'
              }`}
              ref={ref2}
            >
              <div className="input-container">
                <input
                  type="text"
                  placeholder="Buscar Jugador 2"
                  value={busqueda2}
                  onChange={(e) => {
                    setBusqueda2(e.target.value);
                    setSugerencias2(filtrarSugerencias(e.target.value));
                  }}
                  disabled={jugador2 !== null}
                />
                {busqueda2 && (
                  <button
                    className="clear-btn"
                    onClick={() => limpiarBusqueda(setBusqueda2, setJugador2, setSugerencias2)}
                  >
                    ✖
                  </button>
                )}
              </div>
              {sugerencias2.length > 0 && (
                <ul className="suggestions">
                  {sugerencias2.map((j, i) => (
                    <li
                      key={i}
                      onMouseDown={() => seleccionarJugador(j.Nombre, setJugador2, setBusqueda2, setSugerencias2)}
                    >
                      {j.Nombre}
                    </li>
                  ))}
                </ul>
              )}
              {jugador2 && (
                <div className="player-info">
                  <img
                    src={`/Players/${sanitizeFileName(jugador2.Nombre)}.png`}
                    alt={jugador2.Nombre}
                    className="player-image"
                    onError={(e) => {
                      e.target.src = "/Players/unknown.svg";
                      e.target.onerror = null;
                    }}
                  />
                  <h3>{jugador2.Nombre}</h3>
                  <div className="stats">
                    {["Rojo", "Naranja", "Verde", "Azul"].map((color) => (
                      <div key={color} className="stat-bar-container">
                        <div
                          className="probability-bar"
                          style={{
                            height: `${10 + jugador2[color] * 1.2}%`,
                            background: `var(--${color.toLowerCase()})`,
                          }}
                        />
                        <span>{color}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Botón de comparar */}
          
        </div>
        
       
      <button className="compare-button" onClick={handleComparar}>
            Comparar
      </button>
      <GoogleAd/>
      </div>
      
      
      <Footer />
    </div>
  );
};

export default ComparePlayers;
