import React, { useEffect } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import './PrivacyPolicy.css';

const PrivacyPolicy = () => {
  
  useEffect(() => {
    // Hace scroll hacia arriba al montar el componente
    window.scrollTo(0, 0);
  }, []);

  return (
    <div>
      <Header />
      <div className="privacy-policy">
        <h1>Política de Privacidad</h1>
        <p>
          En <strong>fantasIA</strong>, respetamos la privacidad de nuestros usuarios. Esta Política de Privacidad describe cómo recopilamos y utilizamos información en nuestro sitio de consultas de estadísticas de rendimiento deportivo.
          No solicitamos ni almacenamos información personal identificable de nuestros usuarios.
        </p>

        <h2>1. Información Recopilada</h2>
        <p>En nuestro sitio web, no pedimos que los usuarios se registren ni proporcionen información personal como nombre, correo electrónico o número de teléfono. La información que recopilamos se limita a:</p>
        <ul>
          <li><strong>Información de uso</strong>: Datos anónimos sobre cómo los usuarios interactúan con la página, como las estadísticas consultadas y las páginas visitadas. Esto nos ayuda a mejorar nuestro contenido y servicios.</li>
          <li><strong>Información técnica</strong>: Podemos recopilar información como la dirección IP, tipo de navegador y dispositivo utilizado para optimizar la experiencia del usuario y asegurar la seguridad del sitio.</li>
          <li><strong>Cookies</strong>: Utilizamos cookies para mejorar la experiencia de usuario. Estas cookies no recopilan información personal y pueden ser gestionadas desde la configuración del navegador del usuario.</li>
        </ul>

        <h2>2. Uso de la Información</h2>
        <p>La información recopilada se utiliza exclusivamente para:</p>
        <ul>
          <li>Mejorar la funcionalidad del sitio y la calidad de las estadísticas deportivas ofrecidas.</li>
          <li>Analizar el tráfico y patrones de uso de manera anónima.</li>
          <li>Garantizar la seguridad y el rendimiento adecuado de nuestra plataforma.</li>
        </ul>

        <h2>3. No Compartimos Información con Terceros</h2>
        <p>No compartimos información de los usuarios con terceros. La información de uso y técnica que recopilamos se mantiene de manera anónima y es utilizada únicamente para los fines mencionados anteriormente.</p>

        <h2>4. Seguridad de la Información</h2>
        <p>Utilizamos medidas de seguridad razonables para proteger la información que recopilamos. Sin embargo, debido a la naturaleza de Internet, no podemos garantizar la seguridad absoluta de los datos.</p>

        <h2>5. Cookies y Opciones de Configuración</h2>
        <p>Utilizamos cookies para mejorar la experiencia en el sitio. Estas cookies pueden ser desactivadas en las configuraciones del navegador del usuario si así lo desea. Para más información sobre el uso de cookies, consulte nuestra <a href="/politica-cookies">Política de Cookies</a>.</p>

        <h2>6. Cambios en esta Política</h2>
        <p>Empleamos cookies esenciales para el funcionamiento de nuestra página web. Estas cookies no recopilan información personal. Los usuarios tienen la opción de desactivar las cookies desde la configuración de su navegador, aunque esto podría afectar la experiencia en el sitio.</p>

        <h2>7. Noticias y Predicciones</h2>
        <p>
          Todas las noticias publicadas en <strong>fantasIA</strong> tienen un carácter meramente orientativo y no deben ser consideradas como información oficial o definitiva.  
          Nuestro objetivo es proporcionar análisis y predicciones basados en datos, pero estos pueden variar con el tiempo y no garantizamos la exactitud total de la información.  
          Los usuarios son responsables de interpretar y utilizar estos datos bajo su propio criterio, y no nos hacemos responsables de decisiones tomadas en base a la información publicada en nuestro sitio.
        </p>

        <h2>8. Contacto</h2>
        <p>Si tienes alguna pregunta sobre nuestra Política de Privacidad, puedes contactarnos a través de la sección de <a href="/contacto-fantasIA">Contacto</a> en nuestro sitio.</p>

        <h2>9. Uso de Predicciones y Restricciones Comerciales</h2>
        <p>
          Las predicciones y estadísticas deportivas proporcionadas en nuestro sitio son de uso exclusivo para fines informativos y personales. No se permite utilizar estas predicciones con fines comerciales sin la autorización previa y por escrito de <strong>fantasIA</strong>. Cualquier entidad o individuo que desee hacer uso comercial de dicha información deberá solicitar permiso a través de nuestros canales de contacto. El uso no autorizado podrá dar lugar a las acciones legales pertinentes.
        </p>
      </div>
      <Footer />
    </div>
  );
};

export default PrivacyPolicy;
