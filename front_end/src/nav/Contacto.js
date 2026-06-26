import React, { useEffect, useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import './Contacto.css';

const Contacto = () => {
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    message: '',
  });

  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0); // Hace scroll hacia arriba al montar el componente
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Evita que se ingresen caracteres no permitidos en el nombre
    if (name === 'name' && !/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]*$/.test(value) && value !== '') {
      setErrorMessage('El nombre solo puede contener letras y espacios.');
      return;
    }

    // Limpiar mensajes previos y actualizar el estado del formulario
    setErrorMessage('');
    setFormState((prevState) => ({
      ...prevState,
      [name]: value.trim(), // 🔍 Evita espacios en blanco al inicio y final
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage('');
    setErrorMessage('');
    setLoading(true);

    // 📌 Validaciones adicionales en el cliente
    if (formState.name.length < 2 || formState.name.length > 255) {
      setErrorMessage('El nombre debe tener entre 2 y 255 caracteres.');
      setLoading(false);
      return;
    }

    // 📧 Validación de email con expresión regular mejorada
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(formState.email)) {
      setErrorMessage('Por favor, introduce un correo electrónico válido.');
      setLoading(false);
      return;
    }

    if (formState.message.length < 10 || formState.message.length > 250) {
      setErrorMessage('El mensaje debe tener entre 10 y 250 caracteres.');
      setLoading(false);
      return;
    }
    const protocol = window.location.protocol; // Obtiene 'http:' o 'https:'
    const API_URL = `${protocol}//prediccionesfantasy.com`; // URL base dinámica
    try {
      const response = await fetch(`${API_URL}/contacto/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formState),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccessMessage('¡Tu mensaje se ha enviado correctamente!');
        setErrorMessage('');
        setFormState({ name: '', email: '', message: '' }); // 🔄 Resetea el formulario
      } else {
        setErrorMessage(data.error || 'Hubo un error al enviar tu mensaje.');
      }
    } catch (error) {
      setErrorMessage('No se pudo conectar con el servidor. Inténtalo de nuevo más tarde.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="contacto-page">
      <Header />
      <div className="contacto-container">
        <h2>Contacto</h2>
        <p className="intro-text">¿Tienes alguna duda? Contáctanos y estaremos encantados de ayudarte.</p>

        {/* Mensajes de éxito o error */}
        {successMessage && <p className="success-message">{successMessage}</p>}
        {errorMessage && <p className="error-message">{errorMessage}</p>}

        <form onSubmit={handleSubmit}>
          <label htmlFor="name">Nombre</label>
          <input
            type="text"
            id="name"
            name="name"
            placeholder="Tu nombre completo"
            value={formState.name}
            onChange={handleChange}
            required
          />

          <label htmlFor="email">Correo Electrónico</label>
          <input
            type="email"
            id="email"
            name="email"
            placeholder="Tu correo electrónico"
            value={formState.email}
            onChange={handleChange}
            required
          />

          <label htmlFor="message">Mensaje</label>
          <textarea
            id="message"
            name="message"
            placeholder="Escribe aquí tu mensaje..."
            value={formState.message}
            onChange={handleChange}
            required
            maxLength={250} // Limita el número de caracteres a 250
          ></textarea>

          <button className="button" type="submit" disabled={loading}>
            {loading ? 'Enviando...' : 'Enviar'}
          </button>
        </form>
      </div>
      <Footer />
    </div>
  );
};

export default Contacto;
