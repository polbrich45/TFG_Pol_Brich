import React, { useState, useEffect } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import "./Squad.css";
import GoogleAd from "./GoogleAd";


// Funciones auxiliares para manejar cookies
const setCookie = (name, value, days = 7) => {
  const expires = new Date();
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
  document.cookie = `${name}=${JSON.stringify(value)};expires=${expires.toUTCString()};path=/`;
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
    'ğ': 'g', 'Ğ': 'G',
    'ı': 'i', 'İ': 'I',
    'ş': 's', 'Ş': 'S',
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
  };
  return name
    .split('')
    .map(char => accentsMap[char] || char)
    .join('')
    .replace(/\s+/g, '_');
};

const getCookie = (name) => {
  const cookies = document.cookie.split("; ");
  const found = cookies.find((row) => row.startsWith(`${name}=`));
  return found ? JSON.parse(found.split("=")[1]) : null;
};

const Squad = () => {
  // Simula un usuario logueado (si quisieras distinguir por usuario, podrías
  // incluir su ID o email en la cookie).
  const usuarioId = 1;

  // Estado para guardar la lista de todos los jugadores (de la API general)
  const [jugadores, setJugadores] = useState([]);

  // Estado para mostrar la mejor alineación calculada
  const [mejorAlineacion, setMejorAlineacion] = useState(null);

  // Estado para controlar la vista: selección de jugadores o visualización de formación
  const [showFormation, setShowFormation] = useState(false);

  // Estructura inicial: 2 GK, 5 DF, 5 MF, 4 FW
  const initialSlots = {
    goalkeepers: Array.from({ length: 2 }, () => ({
      busqueda: "",
      jugador: null,
      sugerencias: [],
    })),
    defenders: Array.from({ length: 5 }, () => ({
      busqueda: "",
      jugador: null,
      sugerencias: [],
    })),
    midfielders: Array.from({ length: 5 }, () => ({
      busqueda: "",
      jugador: null,
      sugerencias: [],
    })),
    forwards: Array.from({ length: 4 }, () => ({
      busqueda: "",
      jugador: null,
      sugerencias: [],
    })),
  };

  // Estado con la alineación actual (slots)
  const [squad, setSquad] = useState(initialSlots);

  // Formaciones disponibles para calcular la mejor alineación
  const formaciones = [
    { defensa: 4, medio: 4, delantero: 2 },
    { defensa: 4, medio: 3, delantero: 3 },
    { defensa: 3, medio: 5, delantero: 2 },
    { defensa: 3, medio: 4, delantero: 3 },
    { defensa: 5, medio: 3, delantero: 2 },
    { defensa: 4, medio: 5, delantero: 1 },
    { defensa: 5, medio: 4, delantero: 1 },
    { defensa: 4, medio: 2, delantero: 4 },
    { defensa: 3, medio: 6, delantero: 1 },
    { defensa: 5, medio: 2, delantero: 3 },
    { defensa: 5, medio: 5, delantero: 0 },
    { defensa: 4, medio: 3, delantero: 3 },
    { defensa: 5, medio: 3, delantero: 2 },
  ];

  /*****************************************
   * 1) Cargar jugadores de la API general *
   *****************************************/
  useEffect(() => {
    const protocol = window.location.protocol; // Obtiene 'http:' o 'https:'
    const API_URL = `${protocol}//prediccionesfantasy.com`; // URL base dinámica
    const fetchJugadores = async () => {
      try {
        // Carga de todos los jugadores disponibles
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

  /***************************************************
   * 2) Cargar la alineación desde cookies (si existe) *
   ***************************************************/
  useEffect(() => {
    const alineacionGuardada = getCookie("alineacion");
    if (alineacionGuardada) {
      // Mapeamos la lista de jugadores guardados en cookies
      // a la estructura de 'squad'.
      const nuevaAlineacion = mapJugadoresToSquad(alineacionGuardada);
      setSquad(nuevaAlineacion);
    }
  }, [usuarioId]);

  /**
   * Función auxiliar para mapear un array de jugadores al formato
   * de 'squad' (GK, DF, MF, FW con su cantidad tope en cada sección).
   */
  const mapJugadoresToSquad = (jugadoresAlineados) => {
    // Creamos una estructura vacía
    let newSquad = {
      goalkeepers: [],
      defenders: [],
      midfielders: [],
      forwards: [],
    };

    // 1) Porteros
    const gks = jugadoresAlineados.filter((j) => j.Posicion === "GK").slice(0, 2);
    gks.forEach((j) => {
      newSquad.goalkeepers.push({
        busqueda: j.Nombre,
        jugador: j,
        sugerencias: [],
      });
    });
    while (newSquad.goalkeepers.length < 2) {
      newSquad.goalkeepers.push({
        busqueda: "",
        jugador: null,
        sugerencias: [],
      });
    }

    // 2) Defensas
    const defs = jugadoresAlineados
      .filter((j) => ["DF", "CB", "LB", "RB"].includes(j.Posicion))
      .slice(0, 5);
    defs.forEach((j) => {
      newSquad.defenders.push({
        busqueda: j.Nombre,
        jugador: j,
        sugerencias: [],
      });
    });
    while (newSquad.defenders.length < 5) {
      newSquad.defenders.push({
        busqueda: "",
        jugador: null,
        sugerencias: [],
      });
    }

    // 3) Mediocampistas
    const meds = jugadoresAlineados
      .filter((j) => ["CM", "LM", "RM", "AM"].includes(j.Posicion))
      .slice(0, 5);
    meds.forEach((j) => {
      newSquad.midfielders.push({
        busqueda: j.Nombre,
        jugador: j,
        sugerencias: [],
      });
    });
    while (newSquad.midfielders.length < 5) {
      newSquad.midfielders.push({
        busqueda: "",
        jugador: null,
        sugerencias: [],
      });
    }

    // 4) Delanteros
    const fwds = jugadoresAlineados
      .filter((j) => ["FW", "LW", "RW"].includes(j.Posicion))
      .slice(0, 4);
    fwds.forEach((j) => {
      newSquad.forwards.push({
        busqueda: j.Nombre,
        jugador: j,
        sugerencias: [],
      });
    });
    while (newSquad.forwards.length < 4) {
      newSquad.forwards.push({
        busqueda: "",
        jugador: null,
        sugerencias: [],
      });
    }

    return newSquad;
  };

  /****************************************************
   * 3) Guardar la alineación seleccionada en cookies  *
   ****************************************************/
  const guardarAlineacion = () => {
    // Recolectar todos los jugadores actualmente seleccionados
    const allSelected = [
      ...squad.goalkeepers,
      ...squad.defenders,
      ...squad.midfielders,
      ...squad.forwards,
    ]
      .filter((slot) => slot.jugador)
      .map((slot) => slot.jugador);

    setCookie("alineacion", allSelected);
  };

  // Verifica si un jugador ya está seleccionado
  const jugadorYaSeleccionado = (nombreJugador) => {
    return Object.values(squad)
      .flat()
      .some((slot) => slot.jugador && slot.jugador.Nombre === nombreJugador);
  };

  /**
   * Filtra sugerencias por texto y categoría, excluyendo jugadores ya seleccionados
   */
  const filtrarSugerencias = (texto, category) => {
    const posicionesValidas = {
      goalkeepers: ["GK"],
      defenders: ["DF", "CB", "LB", "RB"],
      midfielders: ["CM", "LM", "RM", "AM"],
      forwards: ["FW", "LW", "RW"],
    }[category];

    return jugadores
      .filter(
        (j) =>
          posicionesValidas.includes(j.Posicion) &&
          j.Nombre.toLowerCase().includes(texto.toLowerCase()) &&
          !jugadorYaSeleccionado(j.Nombre)
      )
      .slice(0, 5);
  };

  /**
   * Maneja la escritura en un input de búsqueda de cada slot
   */
  const handleInputChange = (category, index, value) => {
    const nuevasSugerencias = filtrarSugerencias(value, category);
    setSquad((prev) => {
      const updatedCategory = [...prev[category]];
      updatedCategory[index] = {
        busqueda: value,
        jugador: null,
        sugerencias: nuevasSugerencias,
      };
      return { ...prev, [category]: updatedCategory };
    });
  };

  /**
   * Selecciona un jugador de la lista de sugerencias si no está ya seleccionado
   */
  const seleccionarJugador = (category, index, jugadorSeleccionado) => {
    if (!jugadorYaSeleccionado(jugadorSeleccionado.Nombre)) {
      setSquad((prev) => {
        const updatedCategory = [...prev[category]];
        updatedCategory[index] = {
          busqueda: jugadorSeleccionado.Nombre,
          jugador: jugadorSeleccionado,
          sugerencias: [],
        };
        return { ...prev, [category]: updatedCategory };
      });
    }
  };

  const categoryNames = {
    goalkeepers: "PORTEROS",
    defenders: "DEFENSAS",
    midfielders: "MEDIOCENTROS",
    forwards: "DELANTEROS",
  };

  /**
   * Limpia la búsqueda de un slot (quita el jugador asignado y borra el input)
   */
  const limpiarBusqueda = (category, index) => {
    setSquad((prev) => {
      const updatedCategory = [...prev[category]];
      updatedCategory[index] = {
        busqueda: "",
        jugador: null,
        sugerencias: [],
      };
      return { ...prev, [category]: updatedCategory };
    });
  };

  /**
   * Calcula la mejor alineación posible (basada en 'Prediccion')
   * y la guarda automáticamente en cookies.
   */
  const calcularMejorAlineacion = () => {
    const seleccionados = {
      goalkeepers: squad.goalkeepers.filter((s) => s.jugador),
      defenders: squad.defenders.filter((s) => s.jugador),
      midfielders: squad.midfielders.filter((s) => s.jugador),
      forwards: squad.forwards.filter((s) => s.jugador),
    };

    let mejorFormacion = null;
    let mejorPuntaje = -Infinity;

    formaciones.forEach((formacion) => {
      if (
        seleccionados.defenders.length >= formacion.defensa &&
        seleccionados.midfielders.length >= formacion.medio &&
        seleccionados.forwards.length >= formacion.delantero
      ) {
        const obtenerPrediccion = (slot) =>
          parseFloat(slot?.jugador?.Prediccion ?? 0);

        const portero = seleccionados.goalkeepers
          .sort((a, b) => obtenerPrediccion(b) - obtenerPrediccion(a))[0];
        const defensas = seleccionados.defenders
          .sort((a, b) => obtenerPrediccion(b) - obtenerPrediccion(a))
          .slice(0, formacion.defensa);
        const medios = seleccionados.midfielders
          .sort((a, b) => obtenerPrediccion(b) - obtenerPrediccion(a))
          .slice(0, formacion.medio);
        const delanteros = seleccionados.forwards
          .sort((a, b) => obtenerPrediccion(b) - obtenerPrediccion(a))
          .slice(0, formacion.delantero);

        const puntaje = [portero, ...defensas, ...medios, ...delanteros].reduce(
          (sum, p) => sum + obtenerPrediccion(p),
          0
        );

        if (puntaje > mejorPuntaje) {
          mejorPuntaje = puntaje;
          mejorFormacion = {
            formacion,
            portero,
            defensas,
            medios,
            delanteros,
            puntaje,
          };
        }
      }
    });

    setMejorAlineacion(mejorFormacion);

    if (mejorFormacion) {
      const finalPlayers = [
        mejorFormacion.portero?.jugador,
        ...mejorFormacion.defensas.map((d) => d.jugador),
        ...mejorFormacion.medios.map((m) => m.jugador),
        ...mejorFormacion.delanteros.map((f) => f.jugador),
      ].filter(Boolean);

      setCookie("alineacion", finalPlayers);
    }
  };

  /**
   * Renderiza cada slot: input, sugerencias, imagen + nombre
   */
  const renderSlot = (category, slot, index) => (
    <div key={index} className="squad-player-slot">
      <div className="squad-input-container">
        <input
          type="text"
          placeholder={`Jugador ${index + 1}`}
          value={slot.busqueda}
          onChange={(e) => handleInputChange(category, index, e.target.value)}
          disabled={!!slot.jugador}
        />
        {slot.busqueda && (
          <button className="squad-clear-btn" onClick={() => limpiarBusqueda(category, index)}>
            ✖
          </button>
        )}
      </div>
      {slot.sugerencias.length > 0 && (
        <ul className="squad-suggestions">
          {slot.sugerencias.map((j, i) => (
            <li key={i} onMouseDown={() => seleccionarJugador(category, index, j)}>
              {j.Nombre}
            </li>
          ))}
        </ul>
      )}
      {slot.jugador && (
        <div className="squad-player-info">
          <img
            src={`/Players/${sanitizeFileName(slot.jugador.Nombre)}.png`}
            alt={slot.jugador.Nombre || "Desconocido"}
            onError={(e) => {
              e.target.src = "/Players/unknown.svg";
            }}
          />
          <span>{slot.jugador.Nombre}</span>
        </div>
      )}
    </div>
  );

  return (
    <div className="squad-page-container">
      <Header />
      <div className="ad-xi">
        <GoogleAd />
      </div>

      <div className="squad-main-square">
        {showFormation ? (
          // Vista de formación (predicción)
          <div className="squad-formation-view">
            <div className="squad-alineacion-result">
              {mejorAlineacion ? (
                <>
                  <h2>Tu mejor XI predecido por fantasIA</h2>
                  <div className="squad-formation-display">
                    {/* Delanteros */}
                    <div className="squad-line">
                      {mejorAlineacion.delanteros.map((f, i) => (
                        <div key={i} className="squad-player-box-squad">
                          <img
                            src={`/Players/${sanitizeFileName(f.jugador.Nombre)}.png`}
                            alt={f.jugador.Nombre || "Desconocido"}
                            className="squad-player-img"
                            onError={(e) => (e.target.src = "/Players/unknown.svg")}
                          />
                          <span className="squad-player-name-squad">{f.jugador.Nombre}</span>
                        </div>
                      ))}
                    </div>
                    {/* Mediocampistas */}
                    <div className="squad-line">
                      {mejorAlineacion.medios.map((m, i) => (
                        <div key={i} className="squad-player-box-squad">
                          <img
                            src={`/Players/${sanitizeFileName(m.jugador.Nombre)}.png`}
                            alt={m.jugador.Nombre || "Desconocido"}
                            className="squad-player-img"
                            onError={(e) => (e.target.src = "/Players/unknown.svg")}
                          />
                          <span className="squad-player-name-squad">{m.jugador.Nombre}</span>
                        </div>
                      ))}
                    </div>
                    {/* Defensas */}
                    <div className="squad-line">
                      {mejorAlineacion.defensas.map((d, i) => (
                        <div key={i} className="squad-player-box-squad">
                          <img
                            src={`/Players/${sanitizeFileName(d.jugador.Nombre)}.png`}
                            alt={d.jugador.Nombre || "Desconocido"}
                            className="squad-player-img"
                            onError={(e) => (e.target.src = "/Players/unknown.svg")}
                          />
                          <span className="squad-player-name-squad">{d.jugador.Nombre}</span>
                        </div>
                      ))}
                    </div>
                    {/* Portero */}
                    <div className="squad-line">
                      {mejorAlineacion.portero ? (
                        <div className="squad-player-box-squad">
                          <img
                            src={`/Players/${sanitizeFileName(mejorAlineacion.portero.jugador.Nombre)}.png`}
                            alt={mejorAlineacion.portero.jugador.Nombre || "Desconocido"}
                            className="squad-player-img"
                            onError={(e) => (e.target.src = "/Players/unknown.svg")}
                          />
                          <span className="squad-player-name-squad">
                            {mejorAlineacion.portero.jugador.Nombre}
                          </span>
                        </div>
                      ) : (
                        <span className="squad-empty-slot">Sin portero</span>
                      )}
                    </div>
                  </div>
                  <button
                    className="squad-back-btn"
                    onClick={() => {
                      setShowFormation(false);
                      // Mueve la página completamente arriba
                      window.scrollTo(0, 0);
                      document.documentElement.scrollTop = 0;
                      document.body.scrollTop = 0;
                    }}
                  >
                    Volver
                  </button>
                </>
              ) : (
                <p>
                  Selecciona jugadores y haz clic en <strong>"Calcular Mejor Alineación"</strong> para ver la formación.
                </p>
              )}
            </div>
          </div>
        ) : (
          // Vista de selección de jugadores
          <div className="squad-selection-view">
            <h2>Selecciona los jugadores que tienes en tu plantilla</h2>
            <div className="squad-selection-section">
              {Object.entries(squad).map(([category, slots]) => (
                <section key={category} className="squad-category-section">
                  <h3>{categoryNames[category]}</h3>
                  <div className="squad-category-grid">
                    {slots.map((slot, index) => renderSlot(category, slot, index))}
                  </div>
                </section>
              ))}

              <div className="squad-buttons-row-quad">
                <button
                  className="squad-calculate-btn"
                  onClick={() => {
                    calcularMejorAlineacion();
                    guardarAlineacion();
                    setShowFormation(true);
                    // Mueve la página completamente arriba
                    window.scrollTo(0, 0);
                    document.documentElement.scrollTop = 0;
                    document.body.scrollTop = 0;
                  }}
                >
                  Calcular Mejor Alineación
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="ad-xi">
        <GoogleAd />
      </div>
      <Footer />
    </div>
  );
};

export default Squad;
