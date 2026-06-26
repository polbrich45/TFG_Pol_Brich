import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    // Desplaza la página al inicio sin animaciones
    window.scrollTo(0, 0);
    
    // Solución extra para navegadores que no responden bien a scrollTo
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

  }, [pathname]);

  return null;
};

export default ScrollToTop;
