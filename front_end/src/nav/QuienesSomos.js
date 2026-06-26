import React, { useEffect } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import './QuienesSomos.css';

const QuienesSomos = () => {
  useEffect(() => {
    // Hace scroll hacia arriba al montar el componente
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="quienes-somos-page">
      <Header /> {/* Cabecera */}

      <div className="content-body">
        <div className="content-header">
          <h2>Sobre <span className="highlight">fantasIA</span></h2>
        </div>

        <p>
          <strong>fantasIA</strong> es una iniciativa desarrollada como parte de un proyecto académico en ingeniería, con el objetivo de aplicar conocimientos avanzados en programación, análisis de datos e inteligencia artificial. La plataforma está diseñada para ofrecer predicciones precisas y útiles para los participantes de <em>LaLiga Fantasy</em>.
        </p>

        <h3>Inspiración detrás del Proyecto</h3>
        <p>
          Este proyecto surge como una oportunidad de integrar tecnología avanzada con el mundo de las competiciones Fantasy. Con un enfoque en el aprendizaje constante, <strong>fantasIA</strong> busca demostrar cómo la inteligencia artificial puede transformar la toma de decisiones estratégicas, basándose en datos sólidos y análisis rigurosos.
        </p>

        <h3>Lo que Ofrece fantasIA</h3>
        <p>
          Utilizando una base de datos extensa y modelos predictivos entrenados con información histórica de jugadores, <strong>fantasIA</strong> proporciona insights clave para maximizar los puntos en cada jornada de <em>LaLiga Fantasy</em>. Las predicciones están diseñadas para ser precisas, actualizadas y confiables.
        </p>

        <p>
          Si tienes preguntas, sugerencias o necesitas más información, no dudes en visitar nuestra <a href="/contacto-fanatsIA" className="contact-link">página de contacto</a>. Estaré encantado de recibir tus comentarios y continuar mejorando esta herramienta.
        </p>
      </div>

      <Footer /> {/* Pie de página */}
    </div>
  );
};

export default QuienesSomos;
