import React, { createContext, useState, useContext } from 'react';

// Crea el contexto
const UserContext = createContext();

// Crea el proveedor
export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null); // Aquí gestionamos el estado del usuario

  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
};

// Hook personalizado para usar el contexto fácilmente
export const useUser = () => useContext(UserContext);
