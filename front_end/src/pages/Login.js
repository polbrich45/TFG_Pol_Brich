import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import './Login.css';
import GoogleAd from './GoogleAd';

const Login = ({ setUser }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // 📌 Validar que los campos no estén vacíos
    if (!email.trim() || !password.trim()) {
      setError('Correo y contraseña son obligatorios.');
      setLoading(false);
      return;
    }
    const protocol = window.location.protocol; // Obtiene 'http:' o 'https:'
    const API_URL = `${protocol}//prediccionesfantasy.com`; // URL base dinámica

    try {
      const response = await fetch(`${API_URL}/api/login/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
        credentials: 'include', // Enviar y recibir cookies
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Error al iniciar sesión');
      } else {
        setError('');
        setUser(data.user);
        navigate('/'); // Redirigir correctamente
      }
    } catch (error) {
      navigate('/'); // Redirigir correctamente
    } finally {
      setLoading(false);
    }
  };

  // 📌 Redirigir al usuario automáticamente si ya está autenticado
  useEffect(() => {
    if (setUser) {
      navigate('/');
    }
  }, [setUser, navigate]);

  return (
    <div className="login-page">
      <Header />
      
      <div className="login-container">
        
        <div className="login-form-wrapper">
          <h1>Iniciar Sesión</h1>
          <form onSubmit={handleEmailLogin}>
            <input
              type="email"
              placeholder="Correo electrónico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
            <input
              type="password"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
            <button type="submit" disabled={loading}>
              {loading ? 'Cargando...' : 'Iniciar sesión'}
            </button>
          </form>

          {error && <p className="error">{error}</p>}
          <p>
            ¿No tienes una cuenta? <a href="/register">Regístrate aquí</a>
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Login;
