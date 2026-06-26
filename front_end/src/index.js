// index.js
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { UserProvider } from './context/UserContext';
import App from './App';
import BoxPage from './pages/BoxPage';
import QuePredecimos from './nav/QuePredecimos';
import QuienesSomos from './nav/QuienesSomos';
import PrivacyPolicy from './nav/PrivacyPolicy';
import Contacto from './nav/Contacto';
import Position from './pages/Position';
import IdealXIPage from './pages/IdealXIPage';
import Login from './pages/Login';
import Register from './pages/Register';
import ComparePlayers from './pages/ComparePlayers';
import NoticiasDetalle from './pages/NoticiasDetalle';
import NoticiasRecap from './pages/NoticiasRecap';
import Squad from './pages/Squad';
import ScrollToTop from "./components/ScrollToTop"; 

const rootElement = document.getElementById('root');
const root = ReactDOM.createRoot(rootElement);

const NotFound = () => (
  <div style={{ padding: '2rem', textAlign: 'center', color: 'white' }}>
    <h1>404 - Página No Encontrada</h1>
    <p>Lo sentimos, la página que buscas no existe.</p>
  </div>
);

function MainRouter() {
  return (
    <Router>
       <ScrollToTop />
      <Routes>
        <Route path="/" element={<App />} />

        {/* 
          Ruta sin número de jornada, solo "jornadaLaLigaFantasy/:equipos"
          - Ejemplo: "/jornadaLaLigaFantasy/Real-Madrid-vs-FC-Barcelona"
        */}
        <Route 
          path="/jornadaLaLigaFantasy/:equipos"
          element={<BoxPage />} 
        />

        <Route path="/noticia/:slug" element={<NoticiasDetalle />} />
        <Route path="/noticia-fantasia-laliga-fantasy" element={<NoticiasRecap />} />


        <Route path="/top-tier-laliga-fantasy/:position" element={<Position />} />
        <Route path="/once-ideal-laliga-fantasy" element={<IdealXIPage />} />
        <Route path="/prediccion-comparacion-jugadores-laliga-fantasy" element={<ComparePlayers />} />
        <Route path="/tu-mejor-once-laliga-fantasy" element={<Squad />} />
        <Route path="/quienes-somos" element={<QuienesSomos />} />
        <Route path="/que-predecimos" element={<QuePredecimos />} />
        <Route path="/politica-privacidad" element={<PrivacyPolicy />} />
        <Route path="/contacto-fantasIA" element={<Contacto />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

root.render(
  <React.StrictMode>
    <UserProvider>
      <MainRouter />
    </UserProvider>
  </React.StrictMode>
);
