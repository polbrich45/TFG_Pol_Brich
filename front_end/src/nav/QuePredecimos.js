// src/pages/QuePredecimos.js
import React, { useEffect } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import './QuePredecimos.css';

const QuePredecimos = () => {
  useEffect(() => {
    // Hace scroll hacia arriba al montar el componente
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="que-predecimos-page">
      <Header />

      <div className="content-body">
        <div className="content-header">
        <h2>Las Predicciones de <span className="highlight">fantasIA</span></h2>
        </div>

        <p>
          En <strong>fantasIA</strong>, nuestra misión es brindarte 
          <strong> información precisa y confiable</strong> para optimizar tus
          estrategias en <em>LaLiga Fantasy</em>, utilizando las más avanzadas
          herramientas de inteligencia artificial.
        </p>

        <h3>Predicciones basadas en datos</h3>
        <p>
          Contamos con modelos matemáticos y algorítmos de IA entrenados en
          más de <strong>100,000 registros históricos</strong>. Esto nos permite
          predecir el rendimiento de jugadores y equipos con la mayor
          exactitud posible.
        </p>

        <h3>¿Cómo te ayudamos?</h3>
        <ul>
          <li>
            Identificamos a los <strong>mejores jugadores</strong> para tu
            alineación semanal.
          </li>
          <li>
            Te alertamos sobre posibles <strong>rendimientos deficientes o satisfactorios de determinados jugadores</strong> antes
            de tiempo.
          </li>
          <li>
            Ofrecemos un <strong>análisis probabilístico</strong> según tus
            necesidades.
          </li>
        </ul>

        <p>
          En <strong>fantasIA</strong>, no solo anticipamos el futuro: te
          ayudamos a ganar.
        </p>
      </div>

      <Footer />
    </div>
  );
};

export default QuePredecimos;
