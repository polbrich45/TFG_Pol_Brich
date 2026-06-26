import React, { useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useNavigate } from 'react-router-dom';
import './Register.css';
import GoogleAd from './GoogleAd';

const Register = ({ setUser }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // 📌 Validación de entrada antes de enviar la solicitud
    if (!email.trim() || !password.trim() || !confirmPassword.trim()) {
      setError('Todos los campos son obligatorios.');
      setLoading(false);
      return;
    }

    if (password.length < 10) {
      setError('La contraseña debe tener al menos 10 caracteres.');
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      setLoading(false);
      return;
    }
    const protocol = window.location.protocol; // Obtiene 'http:' o 'https:'
    const API_URL = `${protocol}//prediccionesfantasy.com`; // URL base dinámica

    try {
      const response = await fetch(`${API_URL}/api/register/`,{
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        credentials: 'include', // Enviar cookies para la sesión
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Error al registrarse.');
      } else {
        setError('');
        setUser(data.user); // Actualiza el estado global del usuario
        window.location.href = '/'; // Redirigir tras registro exitoso
      }
    } catch (error) {
      navigate('/'); // Redirigir correctamente
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <Header />
      <div className="register-container">
        <div className="register-form-wrapper">
          
          <h1>Regístrate</h1>
          <form onSubmit={handleRegister}>
            <input
              type="email"
              placeholder="Correo electrónico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              maxLength={50}
              autoComplete="email"
            />
            <input
              type="password"
              placeholder="Contraseña (mínimo 10 caracteres)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={10}
              autoComplete="new-password"
            />
            <input
              type="password"
              placeholder="Confirmar contraseña"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={10}
              autoComplete="new-password"
            />
            <button type="submit" disabled={loading}>
              {loading ? 'Registrando...' : 'Registrarse'}
            </button>
          </form>
          {error && <p className="error">{error}</p>}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Register;
